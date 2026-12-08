import type { Project } from "@/content/projects";
import type { Dict, Locale } from "@/lib/i18n";
import { ProjectIframe } from "./ProjectIframe";

// Body of the project overlay: live preview, blurb, stack badges, links.
export function ProjectCard({
  project,
  locale,
  dict,
}: {
  project: Project;
  locale: Locale;
  dict: Dict;
}) {
  return (
    <article className="-mt-14">
      <div className="aspect-[16/9] overflow-hidden border-b-[6px] border-[var(--color-ink)] bg-[var(--color-blue)]">
        {project.preview.type === "iframe" ? (
          <ProjectIframe url={project.preview.url} blockedLabel={dict.work.previewBlocked} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={project.preview.src} alt="" className="h-full w-full object-cover" />
        )}
      </div>
      <div className="flex flex-col gap-4 p-6 md:p-8">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-2xl font-black leading-tight md:text-3xl">{project.title}</h3>
          <span className="border-[3px] border-[var(--color-ink)] bg-[var(--color-yellow)] px-2 py-1 font-mono text-xs font-black">
            {project.year}
          </span>
        </div>
        <p className="border-l-[6px] border-[var(--color-accent)] pl-3 leading-relaxed">{project.blurb[locale]}</p>
        <ul className="flex flex-wrap gap-1.5">
          {project.stack.map((t) => (
            <li key={t} className="border-[2px] border-[var(--color-ink)] px-2 py-0.5 font-mono text-[10px] font-black uppercase">
              {t}
            </li>
          ))}
        </ul>
        <div className="flex gap-3 pt-2">
          {project.live && (
            <a
              href={project.live}
              target="_blank"
              rel="noreferrer"
              className="border-[3px] border-[var(--color-ink)] bg-[var(--color-yellow)] px-4 py-2 font-mono text-xs font-black shadow-[4px_4px_0_var(--color-ink)] hover:-translate-y-0.5"
            >
              {dict.work.live} ↗
            </a>
          )}
          {project.repo && (
            <a
              href={project.repo}
              target="_blank"
              rel="noreferrer"
              className="border-[3px] border-[var(--color-ink)] bg-white px-4 py-2 font-mono text-xs font-black shadow-[4px_4px_0_var(--color-blue)] hover:-translate-y-0.5"
            >
              {dict.work.code} ↗
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
