"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

// Clay bust of Shivam: one raymarched SDF, fitted to landmarks measured on the reference photo
// (head-local units, 1 = 1517 photo px: eyes y=.02 at x=±.15, brows ~.09, nose base -.196, lip line -.288, chin -.49,
// hairline .29, hair top .66). The face outline is lofted from measured half-widths, so the face cut follows the photo.
// map() holds the smooth sculpt; detail() adds hair strands/pores to normals only. The beard is painted as individual hairs.
const frag = /* glsl */ `
precision highp float;
uniform vec2 u_res;
uniform vec2 u_rot;    // yaw, pitch
uniform vec2 u_gaze;   // eye direction, -1..1
uniform float u_blink; // 0 open .. 1 shut

// COLORS (sRGB)
const vec3 SKIN  = vec3(.82,.57,.42);
const vec3 FADE  = vec3(.30,.23,.18);
const vec3 HAIR  = vec3(.07,.05,.04);
const vec3 BEARD = vec3(.12,.1,.095);
const vec3 BROW  = vec3(.075,.055,.045);
const vec3 LIPS  = vec3(.74,.42,.40);
const vec3 TEE   = vec3(.12,.12,.13);
const vec3 IRIS  = vec3(.13,.075,.045);
const float HS = 1.3; // toy head scale

float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float sdEll(vec3 p,vec3 r){float k0=length(p/r);float k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float sdCap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float sdCone(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(ra,rb,h);}
float seg2(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(ra,rb,h);}
float sdRingY(vec3 p,float R,float t){return length(vec2(length(p.xz)-R,p.y))-t;}
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){
  vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float ridge(vec3 x){return 1.-abs(2.*noise(x)-1.);}
vec3 hash33(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float worley(vec3 x){ // distance to nearest cell point: round clumps
  vec3 i=floor(x),f=fract(x);float m=1.;
  for(int k=0;k<27;k++){
    vec3 o=vec3(mod(float(k),3.),mod(floor(float(k)/3.),3.),floor(float(k)/9.))-1.;
    vec3 r=o+hash33(i+o)-f;m=min(m,dot(r,r));
  }
  return sqrt(m);
}

vec3 gH;   // head-local point of the last map() call
vec3 gB;   // body-local point
float dSkin,dHair,dTee,dEye;
float pxw = .002; // pixel footprint at the hit, for anti-aliased paint

// --- fitted landmarks (head-local units). R = his right (x<0), L = his left (x>0): the real face is not symmetric.
// Each value is fitted to landmarks measured on the reference photo, one constant per line.
const vec3 EYE_R=vec3(.1523,.0189,.31);
const vec3 EYE_L=vec3(.1487,.0206,.31);
const vec4 LID_R=vec4(.0923,.0219,-.0147,-.011);
const vec4 LID_L=vec4(.0824,.0209,-.0178,-.0136);
const vec4 MOUTH=vec4(-.2841,.6918,.1506,.1314);
const vec2 LIP=vec2(.0465,.022);
const vec4 NOSE=vec4(-.1412,.0808,.0468,.045);
const vec4 EAR_R=vec4(.355,-.0325,.1304,.2097);
const vec4 EAR_L=vec4(.3543,-.0486,.1402,.155);
const vec2 EAR_F=vec2(.9409,.811);
const float WR0=.2659;
const vec4 WR=vec4(-.0537,2.0333,8.2115,4.7291);
const float WL0=.318;
const vec4 WL=vec4(.0283,.3195,1.5439,-1.9018);
const vec3 BEARD_R=vec3(-.272,-.2143,-.1684);
const vec3 BEARD_L=vec3(-.272,-.1999,-.1545);
const vec3 HAIR_C=vec3(-.0007,.389,.03);
const vec4 HAIR_S=vec4(.4221,.4155,.295,.46);
// EYE: eyeball centre (|x|,y,z). LID: opening half-width, top, bottom, corner height. MOUTH: lip line centre y, curvature,
// corner |x| R, L. LIP: lower, upper lip height. NOSE: tip y, wing |x| R, L, tip radius. EAR: centre |x|, y, half-height, roll; EAR_F: flare R, L.
// W0+W: face half-width w(y)=W0+y*(W.x+y*(W.y+y*(W.z+y*W.w))). BEARD: beard top edge y at |x|=.14,.23,.29. HAIR: centre, radii xR,xL,y,z.

vec3 eyeC(vec3 h){return h.x<0.?EYE_R:EYE_L;}
vec4 eyeLid(vec3 h){return h.x<0.?LID_R:LID_L;}
vec3 eyeLocal(vec3 h){return vec3(abs(h.x),h.y,h.z)-eyeC(h);}
float lidUp(vec4 l,float x){float k=x*x/(l.x*l.x);return mix(l.y,l.w,k)-u_blink*(l.y-l.z+.01)*max(1.-k,0.);}  // arched upper lid
float lidLo(vec4 l,float x){return mix(l.z,l.w,x*x/(l.x*l.x));}                                        // lower lid, raised by the smile
float cornerW(vec3 h){return h.x<0.?MOUTH.z:MOUTH.w;}
float smile(vec3 h){return h.y-(MOUTH.x+MOUTH.y*h.x*h.x);}                // 0 on the lip line
float lipW(vec3 h){float c=cornerW(h);return max(1.-h.x*h.x/(c*c),0.);}     // lip fullness, 0 at the corners
float beardTop(vec3 h){vec3 B=h.x<0.?BEARD_R:BEARD_L;float ax=abs(h.x);return B.x+(B.y-B.x)*clamp((ax-.14)/.09,0.,1.)+(B.z-B.y)*max(ax-.23,0.)/.06;}

// brows: traced centre lines (5 points each, they differ per side) as 2D shapes on the front of the face
float browSDF(vec3 h){
  vec2 p=h.xy;float d;
  if(h.x<0.){ // right brow: blunt outer end, diagonal scar slit through the middle
    d=min(min(seg2(p,vec2(-.259,.077),vec2(-.211,.096),.016,.018),seg2(p,vec2(-.211,.096),vec2(-.158,.101),.018,.018)),
          min(seg2(p,vec2(-.158,.101),vec2(-.105,.093),.018,.015),seg2(p,vec2(-.105,.093),vec2(-.076,.068),.015,.009)));
    vec2 s=p-vec2(-.162,.099);
    d=max(d,-(abs(dot(s,vec2(-.883,.47)))-.0035));                 // the scar
  }else{      // left brow: thinner, long tapering tail
    d=min(min(seg2(p,vec2(.066,.062),vec2(.105,.078),.01,.014),seg2(p,vec2(.105,.078),vec2(.158,.088),.014,.015)),
          min(seg2(p,vec2(.158,.088),vec2(.224,.088),.015,.012),seg2(p,vec2(.224,.088),vec2(.29,.064),.012,.003)));
  }
  return d+step(h.z,.12);
}
float browMask(vec3 h){return smoothstep(.002+pxw,-.002,browSDF(h));}
float earSDF(vec3 h){
  vec4 E=h.x<0.?EAR_R:EAR_L;
  vec3 ea=vec3(abs(h.x),h.y,h.z)-vec3(E.x,E.y,-.01);
  float c=cos(E.w),s=sin(E.w);
  ea.xy=vec2(ea.x*c-ea.y*s,ea.x*s+ea.y*c);                     // top leans out
  float f=h.x<0.?EAR_F.x:EAR_F.y;c=cos(f);s=sin(f);
  ea.xz=vec2(ea.x*c+ea.z*s,-ea.x*s+ea.z*c);                    // face forward-out, concha toward the camera
  float ear=sdEll(ea,vec3(.032,E.z,.074));
  ear=smax(ear,-sdEll(ea-vec3(.03,-.012,.004),vec3(.026,E.z*.75,.052)),.008);   // bowl -> rolled helix rim
  ear=smin(ear,sdEll(ea-vec3(.012,.012,-.004),vec3(.012,E.z*.54,.02)),.012);      // antihelix ridge
  ear=smax(ear,-sdEll(ea-vec3(.02,-.04,.012),vec3(.016,.035,.022)),.008);      // concha by the canal
  return ear;
}
float lipMask(vec3 h){
  float s=smile(h),f=lipW(h),w=pxw;
  float lips=smoothstep(-w,w,s+LIP.x*f)*smoothstep(w,-w,s-LIP.y*f)*step(.01,f);
  float line=smoothstep(.003+w,.001,abs(s))*smoothstep(cornerW(h)-.002,cornerW(h)-.007,abs(h.x));
  return max(lips,line)*step(.2,h.z);
}
float beardMask(vec3 h){
  float ax=abs(h.x);
  float yb=beardTop(h);                                                  // mouth corner -> cheek line -> under the ear
  float bm=smoothstep(.0,-.05,h.y-yb+.012*(noise(h*60.)-.5))*smoothstep(-.12,-.04,h.z)*smoothstep(-.53,-.49,h.y);
  float s=smile(h);
  float mus=1.*mix(1.,.35,smoothstep(.03,.075,s))*smoothstep(.15,.12,ax)*smoothstep(LIP.y*lipW(h)+.001,LIP.y*lipW(h)+.007,s)*smoothstep(NOSE.x-.046,NOSE.x-.065,h.y)*step(.25,h.z)*(1.-.5*smoothstep(.022,.008,ax)); // sparse mustache, lighter philtrum
  // hair density measured on the photo: full on the jaw sides and chin edge, nearly bare chin centre, soul patch stripe
  float bare=smoothstep(.1,.05,length((h.xy-vec2(0,-.395))*vec2(1,1.6)));
  float soul=smoothstep(.02,.01,ax)*smoothstep(-.38,-.365,h.y)*smoothstep(-.33,-.345,h.y)*step(.2,h.z);
  bm=max(bm*mix(.75,1.,smoothstep(-.25,-.36,h.y))*(1.-.95*bare)+soul*.6*bare,mus);
  float lip=smoothstep(-.004,.004,s+LIP.x*lipW(h))*smoothstep(.004,-.004,s-LIP.y*lipW(h)-.003)*step(.2,h.z)*smoothstep(cornerW(h)+.005,cornerW(h)-.01,ax);
  float ear=1.-smoothstep(.004,.02,earSDF(h));
  return bm*(1.-lip)*(1.-ear);
}
// short hair under the curls: a dense fade above the ears, a thin stubble sideburn in front of each ear down to the
// beard, and around the back of the head down to the nape (az: 0 front, 1.57 at the ear, 3.14 at the back)
float scalpHair(vec3 h){
  float ax=abs(h.x),az=atan(ax,h.z);
  float fore=smoothstep(.29,.25,ax)*smoothstep(.12,.22,h.z);              // forehead stays clean up to the temple line-up
  float lo=mix(.06,-.27,smoothstep(1.75,2.2,az));                          // lower edge: ear-top height, rounded nape line
  float fade=smoothstep(lo-.02,lo+.07,h.y)*(1.-fore);
  float sb=.55*smoothstep(1.05,1.2,az)*smoothstep(1.62,1.5,az)*smoothstep(.14,.06,h.y)*smoothstep(-.24,-.16,h.y);
  return max(fade,sb)*smoothstep(.0,.012,earSDF(h));                     // not on the ear itself
}
// beard: short tapered hairs, rooted in cells on a cylinder around the jaw (u = arc length across, v = height).
// Growth follows the photo: straight down on the chin and jaw, down-outward on the mustache.
float beardStrands(vec3 h,float dens,out float glint){
  vec2 uv=vec2(atan(h.x,h.z+.05)*.32,h.y);
  vec2 cs=vec2(.0036,.016);
  float cov=0.,best=0.;glint=0.;
  for(int l=0;l<3;l++){
    vec2 off=vec2(.5,.37)*float(l);
    vec2 c0=floor(uv/cs+off);
    for(int j=0;j<2;j++)for(int i=-3;i<=3;i++){
      vec2 cid=c0+vec2(float(i),float(j));
      vec3 r=hash33(vec3(cid,float(l)*7.1+3.));
      if(r.z>dens)continue;
      vec2 root=(cid+r.xy-off)*cs;
      float m=smoothstep(-.29,-.27,root.y-root.x*root.x)*step(abs(root.x),.16);
      float a=mix(-1.5708+.08*clamp(root.x/.3,-1.,1.),-1.5708+.93*sign(root.x)*smoothstep(.01,.05,abs(root.x)),m)+(fract(r.z*13.7)-.5)*mix(1.,.45,m);
      vec2 dir=vec2(cos(a),sin(a)),nrm=vec2(-dir.y,dir.x);
      float rl=fract(r.x*31.3);
      float len=mix(.005,.02,rl*rl)*mix(1.,.65,m);                            // mostly short, a few long; shorter mustache
      vec2 pa=uv-root;float t=clamp(dot(pa,dir)/len,0.,1.);
      vec2 cp=dir*len*t+nrm*(fract(r.y*7.3)-.5)*.5*len*t*t;                    // slight curl
      float w=.0007*(1.-.45*t),ww=max(w,pxw*.5);
      float c=smoothstep(ww+pxw*.5,ww-pxw*.5,length(pa-cp))*(w/ww);
      cov=1.-(1.-cov)*(1.-c);                                                // union: stays right when many hairs share a pixel
      if(c>best){best=c;glint=step(.88,fract(r.y*17.));}
    }
  }
  return cov;
}
float noseSDF(vec3 h){
  vec3 hm=vec3(abs(h.x),h.y,h.z);
  float d=sdCap(h,vec3(0,.05,.35),vec3(0,NOSE.x+.035,.452),.026);         // narrow straight bridge
  d=smin(d,sdEll(h-vec3(0,NOSE.x,.455),vec3(.052,NOSE.w,.047)),.05);     // broad round tip
  d=smin(d,sdEll(hm-vec3(h.x<0.?NOSE.y:NOSE.z,NOSE.x-.018,.398),vec3(.045,.032,.036)),.06); // wide flat wings blending into the tip
  return d;
}
float neckSDF(vec3 b){return sdCap(b,vec3(0,-.8,-.02),vec3(0,-.18,-.1),.16);}   // set back under the skull: the jaw underside shows
// face cut: cross-sections lofted along y, half-width w(y) fitted to the photo outline (max error .005)
float faceSDF(vec3 h){
  float y=clamp(h.y,-.5,.16);
  float w=h.x<0.?WR0+y*(WR.x+y*(WR.y+y*(WR.z+y*WR.w))):WL0+y*(WL.x+y*(WL.y+y*(WL.z+y*WL.w)));
  float zf=.342+y*(.035+y*(1.043+3.372*y)),zb=-.12;
  float zc=.5*(zf+zb),dz=.5*(zf-zb);
  vec2 q=abs(vec2(h.x/w,(h.z-zc)/dz));
  float pe=mix(2.6,3.6,smoothstep(-.12,-.38,y));                         // squarer jaw section: flat sides, crisp edges
  float n=pow(pow(q.x,pe)+pow(q.y,pe),1./pe);
  float d=(n-1.)*min(w,dz)*.7;
  d=smax(d,-.495+.8*max(.05-h.z,0.)-h.y,.025);                           // jaw underside rises back to the jaw angle
  return smax(d,h.y-.16,.08);
}

float headSDF(vec3 h){
  vec3 hm=vec3(abs(h.x),h.y,h.z);
  // 1. skull + lofted face, cheekbones, smile apples
  float d=smin(smax(sdEll(h-vec3(0,.1,-.04),vec3(.34,.45,.42)),min(-.22-h.y,h.z+.1),.05),faceSDF(h),.06); // skull cut behind the jaw only: clean jaw angle, round occiput
  d=smin(d,sdEll(hm-vec3(.21,-.04,.24),vec3(.09,.06,.08)),.08);
  d=smin(d,sdEll(hm-vec3(.15,-.17,.29),vec3(.07,.055,.06)),.07);
  d=smax(d,-sdEll(hm-vec3(.33,.16,.14),vec3(.05,.08,.07)),.05);         // temple dip
  d=smax(d,-sdCap(hm,vec3(.118,-.165,.335),vec3(.165,-.285,.30),.005),.016); // smile folds
  // 2. eyes: almond lids around a deeper eyeball
  vec3 e=eyeLocal(h);vec4 ld=eyeLid(h);
  d=smax(d,-sdEll(e-vec3(0,0,.03),vec3(ld.x+.003,.0517,.075)),.04);     // shallow socket so the whole eye shows
  float shell=sdEll(e,vec3(ld.x+.0023,.074,.074));
  float up=max(max(shell,-(e.y-lidUp(ld,e.x))),e.y-lidUp(ld,e.x)-.08);
  float lo=max(max(shell,e.y-lidLo(ld,e.x)),-(e.y-lidLo(ld,e.x)+.08));
  d=smin(d,min(up,lo),.02);
  // 3. brow ridge + brows lifted off it
  d=smin(d,sdCap(hm,vec3(.0,.085,.36),vec3(.2,.095,.3),.03),.05);
  d-=.007*smoothstep(.012,-.008,browSDF(h));
  // 4. nose + nostrils
  d=smin(d,noseSDF(h),.05);
  d=smax(d,-(length(hm-vec3(.05,NOSE.x-.036,.425))-.014),.008);
  // 5. lips: thin upper, full lower
  d=smin(d,sdEll(h-vec3(0,MOUTH.x+.012,.355),vec3(.095,.013,.026)),.03);
  d=smin(d,sdEll(h-vec3(0,MOUTH.x-.024,.35),vec3(.10,LIP.x*.63,.034)),.04);
  // 6. ears
  d=smin(d,earSDF(h),.03);
  // 7. beard: short offset, thicker on chin and jaw, paint-only around the mouth
  if(h.y<.08){float bm=beardMask(h); d-=bm*mix(.006,.014,smoothstep(-.3,-.42,h.y))*(1.-smoothstep(.2,.15,abs(h.x))*smoothstep(-.37,-.33,h.y)*smoothstep(.22,.3,h.z));}
  if(h.y>-.35&&d<.03)d-=.004*scalpHair(h);                                // short hair stands off the scalp like the beard
  return d;
}

// hair locks radiate from the crown: Worley cells long along meridians, narrow across them
vec3 lockSpace(vec3 hh){
  vec3 cw=hh-vec3(-.005,-.07,-.06);
  float az=atan(cw.x,cw.z),el=acos(clamp(cw.y/length(cw),-1.,1.));
  return vec3(az,el+sin(az*5.)*.07,length(cw));
}
float hairSDF(vec3 h){
  vec3 hh=h-HAIR_C;
  float tp=smoothstep(-.09,-.27,hh.y);vec3 ht=hh*vec3(1.+.3*tp,1,1.+.15*tp);            // tapers into the fade, no shelf
  float d=sdEll(ht,vec3(hh.x<0.?HAIR_S.x:HAIR_S.y,HAIR_S.z,HAIR_S.w))*.9;
  if(d>.2)return d;
  d=smin(d,sdEll(h-vec3(.04,.33,.31),vec3(.28,.1,.15)),.08);                   // forward sweep
  d=smin(d,sdEll(hh-vec3(-.24,.12,0),vec3(.16,.11,.25)),.06);                  // fuller curl mass, upper right of his head
  vec3 ls=lockSpace(hh);
  float r=1.-worley(ls*vec3(4.2,5.5,7.));                                     // loose clumps
  float c=1.-worley(ls*vec3(8.,9.5,12.5)+vec3(3.1,1.7,0));                     // smaller curls on top of them
  d+=.02-r*.012-c*.022-(noise(hh*5.)-.5)*.026;                                  // uneven volume, not a shell
  d=smin(d,sdEll(h-vec3(0,.1,-.04),vec3(.34,.45,.42))-.012-c*.01,.06);          // lower hair hugs the skull, never thinner
  float ax=abs(h.x);
  float hl=mix(.15,mix(.324,.19,smoothstep(.12,.28,ax)),smoothstep(.0,.3,h.z))-.03*r-.05*c*smoothstep(.2,-.1,h.z); // hairline: forehead .29, temple corners .19; curls hang over the fade
  d=smax(d,-(h.y-hl),.025);
  d=smin(d,sdEll(h-vec3(.17,.285,.355),vec3(.07,.06,.055))+.02-r*.03,.04);      // fringe clump right of centre, down to .22
  return d;
}

float map(vec3 p){
  // body
  vec3 b=p-vec3(0,.22,0); gB=b;
  float tee=sdEll(b-vec3(0,-1.,-.05),vec3(.55,.46,.33));
  tee=smin(tee,min(sdCap(b,vec3(0,-.64,-.05),vec3(-.58,-.8,-.06),.17),sdCap(b,vec3(0,-.64,-.05),vec3(.58,-.8,-.06),.17)),.12);
  tee=smin(tee,min(sdCap(b,vec3(-.6,-.8,-.06),vec3(-.68,-2.,-.06),.17),sdCap(b,vec3(.6,-.8,-.06),vec3(.68,-2.,-.06),.17)),.1);
  tee=smin(tee,sdRingY(b-vec3(0,-.62,.0),.205,.035),.03);
  tee+=.005*(noise(b*vec3(4.,2.,4.))-.5)+.0025*sin(b.y*30.-abs(b.x)*22.+noise(b*6.)*3.)*smoothstep(-.72,-.95,b.y)*smoothstep(.1,.35,abs(b.x)); // soft folds, diagonal pulls from the shoulders
  float neck=neckSDF(b);

  // head: rotate about the neck base, then scale up (toy proportions)
  vec3 q=p-vec3(0,-.15,0);
  float c=cos(u_rot.x),sn=sin(u_rot.x);
  q.xz=vec2(q.x*c-q.z*sn,q.x*sn+q.z*c);
  c=cos(u_rot.y);sn=sin(u_rot.y);
  q.yz=vec2(q.y*c+q.z*sn,-q.y*sn+q.z*c);
  vec3 h=(q-vec3(0,.57,0))/HS;
  gH=h;

  dSkin=smin(headSDF(h)*HS,neck,.035);
  dEye=sdEll(eyeLocal(h),vec3(eyeLid(h).x-.0017,.07,.07))*HS;
  dHair=hairSDF(h)*HS;
  dTee=smin(tee,neck+.02,.02);
  return min(min(dSkin,dHair),min(dTee,dEye));
}

// surface detail for normals only
float detail(vec3 p){
  float d=map(p);
  vec3 h=gH;
  if(d==dHair){
    vec3 hh=h-HAIR_C;
    vec3 ls=lockSpace(hh);
    float c=1.-worley(ls*vec3(8.,9.5,12.5)+vec3(3.1,1.7,0));
    return d-(ridge(vec3(ls.x*70.+c*5.,ls.y*9.,ls.z*25.))*.7+ridge(vec3(ls.x*140.+c*9.,ls.y*18.,ls.z*50.))*.3)*.004*HS; // strands wrap the curls
  }
  if(d==dSkin){
    float bm=h.y<.08?beardMask(h):0.;
    return d-(bm*noise(h*300.)*.0005+scalpHair(h)*noise(h*220.)*.0012+noise(h*260.)*.0003)*HS;
  }
  if(d==dTee){                                                              // jersey: knit wales of small V stitches
    float u=gB.x*140.,v=gB.y*190.+abs(fract(u)-.5);
    float knit=(1.-abs(fract(u)*2.-1.))*(.55+.45*(1.-abs(fract(v)*2.-1.)));
    return d-knit*.0006*smoothstep(.0035,.002,pxw*HS)-noise(gB*vec3(300.,60.,300.))*.0004;
  }
  return d;
}

vec3 normal(vec3 p){
  vec2 k=vec2(1,-1)*.0006;
  return normalize(k.xyy*detail(p+k.xyy)+k.yyx*detail(p+k.yyx)+k.yxy*detail(p+k.yxy)+k.xxx*detail(p+k.xxx));
}
float shadow(vec3 ro,vec3 rd){
  float r=1.,t=.015;
  for(int i=0;i<28;i++){float d=map(ro+rd*t);r=min(r,16.*d/t);t+=clamp(d,.01,.12);if(r<.005||t>2.)break;}
  return clamp(r,0.,1.);
}
float ao(vec3 p,vec3 n){
  float o=0.,w=1.;
  for(int i=1;i<=5;i++){float h=.02*float(i);o+=w*(h-map(p+n*h));w*=.72;}
  return clamp(1.-3.2*o,0.,1.);
}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}

void main(){
  vec2 uv=(2.*gl_FragCoord.xy-u_res)/u_res.y;
  vec3 ro=vec3(0,.75,9.),ta=vec3(0,.24,0);   // far + narrow: portrait-lens perspective like the photo
  vec3 fw=normalize(ta-ro),rt=normalize(cross(fw,vec3(0,1,0))),up=cross(rt,fw);
  vec3 rd=normalize(fw+.137*(uv.x*rt+uv.y*up));
  float px=.274/u_res.y;

  float t=7.4,best=1e9,bestT=t;bool hit=false;
  for(int i=0;i<128;i++){
    float d=map(ro+rd*t);
    float r=d/(px*t);
    if(r<best){best=r;bestT=t;}
    if(d<.0005*t){hit=true;break;}
    t+=d*.92;
    if(t>11.)break;
  }
  float a=hit?1.:clamp(1.-best,0.,1.);
  if(a<=0.){gl_FragColor=vec4(0);return;}
  if(!hit)t=bestT;

  vec3 p=ro+rd*t;
  pxw=px*t/HS;
  vec3 n=normal(p);
  map(p);
  vec3 h=gH;
  float spec=.12,gloss=20.;
  vec3 alb=SKIN;bool skin=false;float bmS=0.;
  float mn=min(min(dSkin,dHair),min(dTee,dEye));
  if(mn==dHair){
    vec3 hh=h-HAIR_C;
    vec3 ls=lockSpace(hh);
    float crest=1.-worley(ls*vec3(8.,9.5,12.5)+vec3(3.1,1.7,0));                // curl tops a touch lighter, gaps dark
    float streak=noise(vec3(ls.x*60.,ls.y*8.,ls.z*18.));
    alb=HAIR*mix(.6,1.45,crest*.7+streak*.3);gloss=10.;spec=.04;
  }else if(mn==dEye){
    vec3 ec=eyeC(h)*vec3(sign(h.x),1,1);
    vec3 look=vec3(sign(h.x)*.2+u_gaze.x*1.4,.1+u_gaze.y*1.,3.)-ec; // centre the iris in the visible opening
    float g=dot(normalize(h-ec),normalize(look));
    float aa=pxw*8.;
    alb=mix(vec3(.68,.6,.54),IRIS,smoothstep(.89-aa,.89+aa,g));
    alb=mix(alb,IRIS*1.8,smoothstep(.95,.975,g)*.4);
    alb=mix(alb,vec3(.015),smoothstep(.985-aa*.5,.985+aa*.5,g));
    alb*=mix(.55,1.,smoothstep(-.03,.012,h.y-ec.y));                    // lid shadow on the eyeball
    spec=1.;gloss=120.;
  }else if(mn==dTee){
    float slub=noise(gB*vec3(18.,240.,18.))*.6+noise(gB*vec3(90.,500.,90.))*.4;   // heather yarn, streaks along the courses
    alb=TEE*mix(.82,1.3,slub)+vec3(.05)*pow(1.-clamp(dot(n,-rd),0.,1.),2.);    // fuzz catches light at grazing angles
    spec=.04;gloss=6.;
  }else{
    skin=true;
    float w=pxw*1.5;
    vec3 hm=vec3(abs(h.x),h.y,h.z);
    float bm=h.y<.08?beardMask(h):0.;
    // short hair (scalp fade, sideburns, nape) and beard share the strand texture; the skin darkens under dense hair
    float sc=scalpHair(h),dens=max(bm,sc);
    alb=mix(SKIN,FADE,sc*.3);
    float gl,hc=dens>.01?beardStrands(h,dens,gl):0.;
    float ndv=clamp(dot(n,-rd),0.,1.);
    hc=1.-pow(1.-hc,1./max(ndv,.45));                                            // hairs overlap where the jaw turns away
    float speck=mix(.27,smoothstep(.5,.85,noise(h*680.)),smoothstep(.0028,.0012,pxw)); // fine stubs; their average once sub-pixel
    alb*=1.-dens*(.38*speck+.3*pow(1.-ndv,2.))*vec3(1.12,1.,.8);                                  // stubble shadow, darker at the outline
    alb=mix(alb,mix(BEARD,vec3(.34,.3,.27),gl),hc*.88);                         // dark hairs, a few catching the sun
    bmS=max(hc,dens*.6);
    // brows painted onto the lifted shape, hairy edge
    alb=mix(alb,BROW,smoothstep(.005+w,-.004,browSDF(h)+.006*noise(h*vec3(420.,70.,70.)))*.93);
    // lash line along the upper lid (heavier at the outer corner), lid crease above it
    vec3 e=eyeLocal(h);vec4 ld=eyeLid(h);
    float lid=smoothstep(.085,.075,length(e*vec3(.0717/ld.x,1,1)))*step(abs(e.x),ld.x+.002);
    float lash=lid*smoothstep(.008+.005*smoothstep(-.02,.07,e.x)+w,.003,abs(e.y-lidUp(ld,e.x)-.004));
    alb=mix(alb,vec3(.03,.02,.015),lash);
    alb=mix(alb,alb*.72,lid*smoothstep(.004+w,.0,abs(e.y-lidUp(ld,e.x)-.016+1.5*e.x*e.x))*smoothstep(.065,.04,abs(e.x)));
    alb=mix(alb,alb*.8,lid*smoothstep(.004+w,.0,abs(e.y-lidLo(ld,e.x)+.002)));
    // lips + lip line + corner shadows
    float s=smile(h);
    alb=mix(alb,LIPS,lipMask(h)*smoothstep(.003,-.003,abs(s)-.04)*smoothstep(.003,.012,lipW(h)));
    alb=mix(alb,vec3(.4,.2,.17),smoothstep(.0025+w,.0005,abs(s))*smoothstep(cornerW(h)-.002,cornerW(h)-.01,abs(h.x))*step(.2,h.z)*.8);
    alb=mix(alb,vec3(.12,.06,.05),smoothstep(.019,.012,length(hm-vec3(.05,NOSE.x-.038,.425))));
    float cw=cornerW(h);alb=mix(alb,alb*.75,smoothstep(.014,.004,length(vec2(abs(h.x)-cw+.002,h.y-MOUTH.x-MOUTH.y*cw*cw)))*step(.2,h.z));
    // moles: forehead above the right brow, right cheek by the beard line
    float mole=max(smoothstep(.0055+w,.003,length(h.xy-vec2(-.094,.129))),smoothstep(.006+w,.0035,length(h.xy-vec2(-.218,-.208))));
    alb=mix(alb,vec3(.22,.12,.08),mole*step(.15,h.z));
    // warmth on cheeks and nose
    alb*=mix(vec3(1),vec3(1.05,.95,.92),smoothstep(.1,.0,length(hm-vec3(.15,-.12,.33)))+smoothstep(.07,.0,length(h-vec3(0,-.14,.47))));
  }
  alb=lin(alb);

  vec3 L=normalize(vec3(-.5,.5,.8));
  vec3 F=normalize(vec3(.62,.49,-.62));
  float ndl=dot(n,L);
  float wrap=clamp((ndl+.3)/1.3,0.,1.);
  float sh=shadow(p+n*.003,L);
  float occ=ao(p,n);
  vec3 key=vec3(1.,.85,.78)*2.6;
  vec3 col=alb*key*wrap*mix(.3,1.,sh);
  col+=alb*vec3(.34,.56,1.)*.6*clamp(dot(n,F),0.,1.)*occ;                       // cool back fill
  col+=alb*(.5+.5*n.y)*vec3(.75,.8,.9)*.55*occ;                                     // sky
  col+=alb*clamp(-n.y,0.,1.)*vec3(.9,.75,.6)*.15*occ;                               // bounce
  if(skin)col+=alb*vec3(1.,.35,.2)*(wrap-max(ndl,0.))*1.1*(1.-bmS);                          // clay subsurface
  col+=pow(1.-max(dot(n,-rd),0.),4.)*vec3(1.,.92,.85)*(mn==dHair?.08:.3)*occ*smoothstep(-.2,.4,n.y);                       // fresnel rim
  col+=key*pow(max(dot(n,normalize(L-rd)),0.),gloss)*spec*sh*.4;
  col=aces(col*.85);
  col=pow(col,vec3(1./2.2));
  gl_FragColor=vec4(col*a,a);
}
`;

const vert = `attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}`;

// ponytail: plain WebGL1 like the wallpapers; no three.js needed for one fullscreen shader.
// yawRef: extra head turn (rad) set by the stage per section, eased like the pointer follow.
export default function Avatar3D({ yawRef }: { yawRef?: { current: number } }) {
  const ref = useRef<HTMLCanvasElement>(null);
  // ssr:false, so document exists here
  const [failed] = useState(() => !document.createElement("canvas").getContext("webgl"));

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || failed) return;
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
    if (!gl) return;

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      return s;
    };
    const vs = sh(gl.VERTEX_SHADER, vert);
    const fs = sh(gl.FRAGMENT_SHADER, frag);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(prog));
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const [uRes, uRot, uGaze, uBlink] = ["u_res", "u_rot", "u_gaze", "u_blink"].map((n) => gl.getUniformLocation(prog, n));

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = { x: 0, y: 0 };
    const cur = { yaw: 0, pitch: 0, gx: 0, gy: 0 };
    let dirty = true;
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      target.x = Math.max(-1, Math.min(1, ((e.clientX - (r.left + r.width / 2)) / window.innerWidth) * 2));
      target.y = Math.max(-1, Math.min(1, ((e.clientY - (r.top + r.height * 0.3)) / window.innerHeight) * 2));
    };
    window.addEventListener("pointermove", onMove);

    // Progressive resolution: cheap frames while the head moves, one sharp frame once it settles.
    const FULL = Math.min(window.devicePixelRatio || 1, 2);
    const setScale = (s: number) => {
      const w = Math.max(1, Math.floor(canvas.clientWidth * s));
      const h = Math.max(1, Math.floor(canvas.clientHeight * s));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    const ro = new ResizeObserver(() => (dirty = true));
    ro.observe(canvas);

    let visible = true;
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
    io.observe(canvas);

    let last = performance.now();
    let settledAt = 0;
    let sharp = false;
    let nextBlink = performance.now() / 1000 + 2;
    let raf = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!visible) return;
      const t = now / 1000;
      const k = 1 - Math.exp(-dt * 5);
      const ke = 1 - Math.exp(-dt * 14);
      const before = cur.yaw + cur.pitch * 3 + cur.gx + cur.gy;
      cur.yaw += (target.x * 0.45 + (yawRef?.current ?? 0) - cur.yaw) * k;
      cur.pitch += (target.y * 0.2 - cur.pitch) * k;
      cur.gx += (target.x - cur.gx) * ke;
      cur.gy += (-target.y - cur.gy) * ke;
      let blink = 0;
      if (!reduce) {
        if (t > nextBlink + 0.16) nextBlink = t + 3 + Math.random() * 3;
        if (t > nextBlink) blink = Math.sin(((t - nextBlink) / 0.16) * Math.PI);
      }
      const moving = Math.abs(cur.yaw + cur.pitch * 3 + cur.gx + cur.gy - before) > 1e-4;
      if (moving) {
        settledAt = now;
        sharp = false;
      }
      const wantSharp = !moving && now - settledAt > 150;
      if (!moving && !dirty && blink <= 0 && (sharp || !wantSharp)) return;
      setScale(wantSharp ? FULL : FULL * 0.6);
      sharp = wantSharp;
      dirty = false;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uRot, cur.yaw, cur.pitch);
      gl.uniform2f(uGaze, cur.gx, cur.gy);
      gl.uniform1f(uBlink, blink);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      ro.disconnect();
      io.disconnect();
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [failed, yawRef]);

  if (failed) {
    return <Image src="/myphoto.webp" alt="Photo of Shivam" width={800} height={1345} className="h-full w-full object-contain" />;
  }
  return <canvas ref={ref} role="img" aria-label="Clay-style 3D bust of Shivam" className="block h-full w-full" />;
}
