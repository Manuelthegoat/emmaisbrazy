import { Link } from "react-router-dom";
import { Media } from "./Cover";
import { PhoneTrio } from "./Phone";
import { Reveal, Tilt } from "./fx";

const accentOf = (p) => p.accent || `hsl(${p.hue} 90% 62%)`;

function CardMedia({ project }) {
  if (project.device === "phone" && project.media?.length) return <PhoneTrio project={project} />;
  return <Media project={project} item={project.media?.[0]} />;
}

export default function ProjectGrid({ items, variant = "default" }) {
  const archive = variant === "archive";
  return (
    <div className={`pgrid${archive ? " pgrid-archive" : ""}`}>
      {items.map((project, index) => {
        const wide = !archive && index === 0;
        const isImage = project.media?.[0]?.type === "image" && project.device !== "phone";
        return (
          <Reveal key={project.slug} delay={(index % 3) * 0.08} className={`pcell${wide ? " wide" : ""}${project.featured && archive ? " wide" : ""}`}>
            <Tilt className="pcard-tilt" max={wide ? 5 : 8}>
              <Link to={`/work/${project.slug}`} className="pcard" data-cursor="Open" style={{ "--accent-p": accentOf(project) }}>
                <span className="pcard-top">
                  <span className={`pcard-status${project.status === "Live" ? " is-live" : ""}`}><i />{project.status || "In progress"}</span>
                  <span className="pcard-num">{String(index + 1).padStart(2, "0")}</span>
                </span>
                <span className={`pcard-media${isImage ? " is-image" : ""}${project.device === "phone" ? " is-phone" : ""}`}>
                  <CardMedia project={project} />
                </span>
                <span className="pcard-info">
                  <span className="pcard-title">{project.title}</span>
                  <span className="pcard-arrow" aria-hidden="true">↗</span>
                </span>
                <span className="pcard-sub">{project.kind} · {project.role} · {project.year}</span>
                <span className="pcard-blurb">{project.blurb}</span>
                <span className="pcard-stack">{project.stack.map((s) => <i key={s}>{s}</i>)}</span>
              </Link>
            </Tilt>
          </Reveal>
        );
      })}
    </div>
  );
}
