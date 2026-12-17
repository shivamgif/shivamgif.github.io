import type { ComponentType } from "react";
import DarkModeWipe from "./dark-mode-wipe";
import NumberOdometer from "./number-odometer";
import TextDecode from "./text-decode";
import DragLift from "./drag-lift";
import AvatarFanOut from "./avatar-fan-out";
import ToastStack from "./toast-stack";
import SwipeActions from "./swipe-actions";
import CheckmarkDraw from "./checkmark-draw";
import CarouselDepth from "./carousel-depth";
import DeleteCollapse from "./delete-collapse";
import ExplodedView from "./exploded-view";
import BeforeAfterHero from "./before-after-hero";
import LiquidDistortion from "./liquid-distortion";
import ParticlePortrait from "./particle-portrait";
import DitherExplosion from "./dither-explosion";
import MagneticType from "./magnetic-type";
import SpotlightReveal from "./spotlight-reveal";
import GravityHeadline from "./gravity-headline";
import InfiniteZoom from "./infinite-zoom";
import SplitFlap from "./split-flap";
import SquashStretch from "./squash-stretch";
import Anticipation from "./anticipation";
import Staging from "./staging";
import PoseToPose from "./pose-to-pose";
import FollowThrough from "./follow-through";
import SlowInSlowOut from "./slow-in-slow-out";
import MovingInArcs from "./moving-in-arcs";
import SecondaryAction from "./secondary-action";
import SnappyTiming from "./snappy-timing";
import ExaggeratedFeedback from "./exaggerated-feedback";
import SolidDrawing from "./solid-drawing";
import OverallAppeal from "./overall-appeal";
import FittsLaw from "./fitts-law";
import BiggerHitAreas from "./bigger-hit-areas";
import HicksLaw from "./hicks-law";
import MillersLaw from "./millers-law";
import DohertyThreshold from "./doherty-threshold";
import PostelsLaw from "./postels-law";
import JakobsLaw from "./jakobs-law";
import FrequencyOfUse from "./frequency-of-use";

// `id` is also the file name: app/catalog/page.tsx reads the source from it.
export type Entry = { id: string; name: string; note: string; Demo: ComponentType };
export type Reel = { id: string; title: string; author: string; url: string; entries: Entry[] };

export const reels: Reel[] = [
  {
    id: "transitions", title: "10 high-craft transitions", author: "theecommguy", url: "https://www.instagram.com/p/DhB18uut7Kn/",
    entries: [
      { id: "dark-mode-wipe", name: "Dark-mode wipe", note: "The new theme spreads out from the toggle like ink.", Demo: DarkModeWipe },
      { id: "number-odometer", name: "Number odometer", note: "Each digit rolls into place instead of swapping.", Demo: NumberOdometer },
      { id: "text-decode", name: "Text decode", note: "Letters scramble, then resolve into the headline.", Demo: TextDecode },
      { id: "drag-lift", name: "Drag lift", note: "The card lifts, its shadow grows and the list parts around it.", Demo: DragLift },
      { id: "avatar-fan-out", name: "Avatar fan-out", note: "Stacked faces spread apart when you hover.", Demo: AvatarFanOut },
      { id: "toast-stack", name: "Toast stack", note: "Notifications compress into a pile, then expand.", Demo: ToastStack },
      { id: "swipe-actions", name: "Swipe actions", note: "The row slides and the actions stretch in behind it.", Demo: SwipeActions },
      { id: "checkmark-draw", name: "Checkmark draw", note: "The circle closes, then the tick draws itself.", Demo: CheckmarkDraw },
      { id: "carousel-depth", name: "Carousel depth", note: "Side cards shrink and blur while the centre stays sharp.", Demo: CarouselDepth },
      { id: "delete-collapse", name: "Delete collapse", note: "The row folds away and the list closes the gap.", Demo: DeleteCollapse },
    ],
  },
  {
    id: "effects", title: "10 website effects", author: "theecommguy", url: "https://www.instagram.com/p/Dgq1SwyiTUR/",
    entries: [
      { id: "exploded-view", name: "Exploded view", note: "Scroll and the product breaks into labelled layers, then snaps back.", Demo: ExplodedView },
      { id: "before-after-hero", name: "Before / after hero", note: "Drag the divider to wipe into a different hero.", Demo: BeforeAfterHero },
      { id: "liquid-distortion", name: "Liquid distortion", note: "Sections ripple and melt into each other, then turn sharp again.", Demo: LiquidDistortion },
      { id: "particle-portrait", name: "Particle portrait", note: "A photo becomes thousands of 3D points that follow the cursor.", Demo: ParticlePortrait },
      { id: "dither-explosion", name: "Dither explosion", note: "An image made of tiny dots bursts into streaks of light on scroll.", Demo: DitherExplosion },
      { id: "magnetic-type", name: "Magnetic type", note: "Letters push away from the cursor, then spring back.", Demo: MagneticType },
      { id: "spotlight-reveal", name: "Spotlight reveal", note: "The cursor is a flashlight on a hidden version of the page.", Demo: SpotlightReveal },
      { id: "gravity-headline", name: "Gravity headline", note: "The letters fall and bounce, and you can flick them around.", Demo: GravityHeadline },
      { id: "infinite-zoom", name: "Infinite zoom", note: "Scroll into the page: every section hides the next one.", Demo: InfiniteZoom },
      { id: "split-flap", name: "Split-flap headline", note: "The key word flips like an airport departure board.", Demo: SplitFlap },
    ],
  },
  {
    id: "principles", title: "20 principles of UX & animation", author: "charles.unemployed", url: "https://www.instagram.com/p/DfphRvFBx54/",
    entries: [
      { id: "squash-stretch", name: "Squash & stretch", note: "Things squish on impact and stretch in motion, which gives them weight.", Demo: SquashStretch },
      { id: "anticipation", name: "Anticipation wind-up", note: "A small pull back before the big move, so people see it coming.", Demo: Anticipation },
      { id: "staging", name: "Staging the focus", note: "Direct the eye to one thing at a time.", Demo: Staging },
      { id: "pose-to-pose", name: "Pose to pose", note: "Set the key poses and let the browser fill in the frames.", Demo: PoseToPose },
      { id: "follow-through", name: "Follow through", note: "Parts keep moving after the body stops, then settle.", Demo: FollowThrough },
      { id: "slow-in-slow-out", name: "Slow in & slow out", note: "Speed up and slow down; never move at a constant speed.", Demo: SlowInSlowOut },
      { id: "moving-in-arcs", name: "Moving in arcs", note: "Move along curves, not straight lines.", Demo: MovingInArcs },
      { id: "secondary-action", name: "Secondary action", note: "A small flourish that backs up the main action.", Demo: SecondaryAction },
      { id: "snappy-timing", name: "Snappy timing", note: "Duration sets the feel. Keep UI animations under 300 ms.", Demo: SnappyTiming },
      { id: "exaggerated-feedback", name: "Exaggerated feedback", note: "Push it past real so the moment lands.", Demo: ExaggeratedFeedback },
      { id: "solid-drawing", name: "Solid drawing in 3D", note: "Give flat things depth and volume.", Demo: SolidDrawing },
      { id: "overall-appeal", name: "Overall appeal", note: "The sum of every detail, done with care.", Demo: OverallAppeal },
      { id: "fitts-law", name: "Fitts’s law", note: "Bigger, closer targets are faster to hit.", Demo: FittsLaw },
      { id: "bigger-hit-areas", name: "Bigger hit areas", note: "The clickable area can be larger than it looks.", Demo: BiggerHitAreas },
      { id: "hicks-law", name: "Hick’s law", note: "More choices mean slower decisions.", Demo: HicksLaw },
      { id: "millers-law", name: "Miller’s law", note: "We hold about seven things in mind, so chunk information.", Demo: MillersLaw },
      { id: "doherty-threshold", name: "Doherty threshold", note: "Respond within 400 ms or it feels slow.", Demo: DohertyThreshold },
      { id: "postels-law", name: "Postel’s law", note: "Accept messy input, give back clean output.", Demo: PostelsLaw },
      { id: "jakobs-law", name: "Jakob’s law", note: "People expect your app to work like the ones they know.", Demo: JakobsLaw },
      { id: "frequency-of-use", name: "Frequency of use", note: "The more often something is used, the less it should animate.", Demo: FrequencyOfUse },
    ],
  },
];
