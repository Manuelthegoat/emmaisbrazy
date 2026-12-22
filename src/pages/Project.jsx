import { Link, useParams } from "react-router-dom";
import ParallaxMedia from "../components/ParallaxMedia";
import { Phone, PhoneTrio } from "../components/Phone";
import { Reveal, SplitText, Tilt } from "../components/fx";
import { projects } from "../projects";
import NotFound from "./NotFound";

export default function Project() {
  const { slug } = useParams();
  const i = projects.findIndex((p) => p.slug === slug);
  if (i < 0) return <NotFound />;
  const p = projects[i];
  const next = projects[(i + 1) % projects.length];
  const phone = p.device === "phone" && p.media?.length > 0;
  const gallery = p.media?.slice(1) || [];
  // Only the parts of the write-up that exist, numbered in order.
  const sections = [["Overview", p.overview], ["The problem", p.challenge], ["What I built", p.solution]].filter(([, text]) => text);
  const accent = p.accent || `hsl(${p.hue} 90% 62%)`;
  // The title shrinks for long words so the longest one always fits the screen.
  const longest = Math.max(...p.title.split(/\s+/).map((w) => w.length));

  return (
    <article className={`project${phone ? " project-phone" : ""}`} style={{ "--accent-p": accent }}>
      <header className="pd-head wrap page-top">
        <Link to="/work" className="ulink back">← Back to work</Link>
        <p className="kicker">{p.kind} · {p.year}</p>
        <h1 className="pd-title" style={{ "--chars": longest }}><SplitText text={p.title} delay={0.6} stagger={0.045} /></h1>
        <Reveal delay={0.9}><p className="lead pd-blurb">{p.blurb}</p></Reveal>

        <Reveal delay={1}>
          <dl className="pd-meta">
            <div><dt>Role</dt><dd>{p.role}</dd></div>
            {p.client && <div><dt>Client</dt><dd>{p.client}</dd></div>}
            <div><dt>Year</dt><dd>{p.year}</dd></div>
            <div><dt>Status</dt><dd>{p.status}</dd></div>
            <div><dt>Stack</dt><dd>{p.stack.join(", ")}</dd></div>
            <div>
              <dt>Links</dt>
              <dd>
                {p.links.live && <a className="ulink" href={p.links.live} target="_blank" rel="noreferrer">{phone ? "App page" : "Live site"} ↗</a>}
                {p.links.github && <a className="ulink" href={p.links.github} target="_blank" rel="noreferrer">Source ↗</a>}
                {!p.links.live && !p.links.github && "Not public"}
              </dd>
            </div>
          </dl>
        </Reveal>
      </header>

      <div className="wrap">
        {phone
          ? <Reveal className="pd-hero-phone"><PhoneTrio project={p} interactive className="trio-xl" /></Reveal>
          : <Reveal><ParallaxMedia project={p} item={p.media?.[0] || { variant: 0 }} /></Reveal>}
      </div>

      <div className="wrap">
        {p.caseStudy ? (
          <>
            {sections.length > 0 && (
              <div className="pd-text">
                {sections.map(([title, text], n) => (
                  <Reveal as="section" key={title} delay={n * 0.08}><span className="pd-num">{String(n + 1).padStart(2, "0")}</span><h2>{title}</h2><p>{text}</p></Reveal>
                ))}
              </div>
            )}
            {p.highlights?.length > 0 && (
              <ul className="pd-highlights">
                {p.highlights.map((h, n) => (
                  <Reveal as="li" key={h} delay={n * 0.08}><span>✦</span>{h}</Reveal>
                ))}
              </ul>
            )}

            {phone ? (
              <section className="pd-screens" aria-label="App screens">
                <div className="sec-head">
                  <div>
                    <p className="kicker">Inside the app</p>
                    <h2 className="sec-title">A look inside</h2>
                  </div>
                  <span className="kicker">{p.media.length} of the screens</span>
                </div>
                <div className="screens-grid">
                  {p.media.map((m, n) => (
                    <Reveal key={m.src} delay={(n % 4) * 0.07} className="screen-cell">
                      <Tilt className="screen-tilt" max={12} scale={1.03}>
                        <Phone src={m.src} alt={m.alt} />
                      </Tilt>
                      <p className="screen-cap"><b>{String(n + 1).padStart(2, "0")}</b> {m.caption}</p>
                      <p className="screen-note">{m.note}</p>
                    </Reveal>
                  ))}
                </div>
              </section>
            ) : gallery.length > 0 && (
              <div className="pd-gallery">
                {gallery.map((m, n) => (
                  <Reveal key={n}><ParallaxMedia project={p} item={m} ratio={n % 3 === 0 ? "16 / 9" : "4 / 3"} /></Reveal>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="wip">
            <h2>Case study in progress</h2>
            <p>I'm still writing this one up. If you want the story now, <Link to="/contact" className="ulink">send me a message</Link>.</p>
          </div>
        )}

        <Link to={`/work/${next.slug}`} className="next" data-cursor="Next">
          <span>Next project</span>
          <strong>{next.title} <em aria-hidden="true">→</em></strong>
        </Link>
      </div>
    </article>
  );
}
