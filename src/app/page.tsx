import Image from "next/image";
import { HeroFlow } from "@/components/HeroFlow";
import { ArrowUpRightIcon, LinkedInIcon } from "@/components/Icons";
import { InquiryForm } from "@/components/InquiryForm";
import { projects, serviceGroups, site, team, teamTools, type Project } from "@/lib/site";

export default function Home() {
  const [featured, ...others] = projects;

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="topbar">
        <div className="wrap topbar-inner">
          <a className="wordmark" href="#top" aria-label={`${site.name}, back to top`}>
            <span className="wordmark-mark" aria-hidden>
              {site.shortName}
            </span>
            <span className="wordmark-name">{site.name}</span>
          </a>
          <nav aria-label="Sections">
            <ul className="nav-links">
              <li>
                <a href="#work">Work</a>
              </li>
              <li>
                <a href="#services">Services</a>
              </li>
              <li>
                <a href="#team">Team</a>
              </li>
            </ul>
          </nav>
          <a className="btn btn-primary btn-small" href="#start">
            Start a project
          </a>
        </div>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="wrap">
            <p className="eyebrow">Freelance · {site.role}</p>
            <h1 id="hero-title" className="hero-title">
              Websites, apps and the automations behind them.
            </h1>
            <div className="hero-sub">
              <p>
                We&rsquo;re Nithishkumar and Narendiran. We build websites, web apps and mobile apps, and we
                automate the repetitive work with Claude Code, Codex, n8n and Make.
              </p>
              <div className="hero-actions">
                <a className="btn btn-primary" href="#start">
                  Start a project
                </a>
                <a className="btn btn-ghost" href="#work">
                  See our work
                </a>
              </div>
            </div>
            <HeroFlow />
          </div>
        </section>

        {/* Work */}
        <section className="section" id="work" aria-labelledby="work-title">
          <div className="wrap">
            <SectionHead eyebrow="Work" id="work-title" title="Projects we've built" />
            <FeaturedProject project={featured} />
            <div className="project-pair">
              {others.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </div>
        </section>

        {/* Services */}
        <section className="section" id="services" aria-labelledby="services-title">
          <div className="wrap">
            <SectionHead
              eyebrow="Services"
              id="services-title"
              title="What we build"
              lead="Pick the closest one when you send your enquiry. If your project needs more than one, describe it and we'll plan the right approach."
            />
            <div className="lanes">
              {serviceGroups.map((group) => (
                <div key={group.name} className={`lane node-${group.nodeKind}`}>
                  <h3 className="lane-title">
                    <span className="kind-dot" aria-hidden />
                    {group.name}
                  </h3>
                  <ul className="lane-list">
                    {group.services.map((s) => (
                      <li key={s.label}>
                        <span className="service-name">{s.label}</span>
                        <span className="service-desc">{s.description}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="section" id="team" aria-labelledby="team-title">
          <div className="wrap">
            <SectionHead
              eyebrow="Team"
              id="team-title"
              title="The team behind your project"
              lead={`We both work as AI automation engineers, with 1+ years building with ${teamTools.join(", ").replace(/, ([^,]*)$/, " and $1")}.`}
            />
            <ul className="team">
              {team.map((person) => (
                <li key={person.name} className="person">
                  <div className={`person-photo fit-${person.photoFit}`}>
                    <Image
                      src={person.photo}
                      alt={`Portrait of ${person.name}`}
                      fill
                      sizes="(max-width: 640px) 120px, 148px"
                    />
                  </div>
                  <div className="person-body">
                    <h3 className="person-name">{person.name}</h3>
                    <p className="person-role">{person.role}</p>
                    <ul className="person-tools" aria-label={`${person.name}'s tools`}>
                      {teamTools.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                    <a
                      className="btn btn-ghost btn-small"
                      href={person.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <LinkedInIcon />
                      LinkedIn profile
                      <span className="sr-only"> for {person.name} (opens in a new tab)</span>
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Start a project */}
        <section className="section section-start" id="start" aria-labelledby="start-title">
          <div className="wrap start-grid">
            <div className="start-copy">
              <p className="eyebrow">Start a project</p>
              <h2 id="start-title" className="section-title">
                Tell us what you need.
              </h2>
              <p className="section-lead">
                Fill in the form and we&rsquo;ll reach out to you. A few lines about your project is enough to
                start.
              </p>
              <ol className="next-steps" aria-label="What happens next">
                <li>
                  <span className="step-name">You send the form</span>
                  <span className="step-desc">Only the phone number is optional.</span>
                </li>
                <li>
                  <span className="step-name">We review your project</span>
                  <span className="step-desc">We read your requirements and what you want to achieve.</span>
                </li>
                <li>
                  <span className="step-name">We reach out to you</span>
                  <span className="step-desc">By email, or by phone if you shared a number.</span>
                </li>
              </ol>
            </div>
            <InquiryForm />
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <p className="footer-name">{site.name}</p>
          <ul className="footer-links">
            {team.map((p) => (
              <li key={p.name}>
                <a href={p.linkedin} target="_blank" rel="noopener noreferrer">
                  {p.name} on LinkedIn
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="footer-meta">© {site.copyrightYear} {site.name}. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}

function SectionHead({ eyebrow, id, title, lead }: { eyebrow: string; id: string; title: string; lead?: string }) {
  return (
    <div className="section-head">
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id} className="section-title">
        {title}
      </h2>
      {lead && <p className="section-lead">{lead}</p>}
    </div>
  );
}

function KindBadge({ project }: { project: Project }) {
  return (
    <span className={`kind-badge node-${project.nodeKind}`}>
      <span className="kind-dot" aria-hidden />
      {project.kind}
    </span>
  );
}

function FeaturedProject({ project }: { project: Project }) {
  return (
    <article className={`project project-featured node-${project.nodeKind}`} id={project.id}>
      <div className="project-main">
        <KindBadge project={project} />
        <h3 className="project-name">{project.name}</h3>
        <p className="project-summary">{project.summary}</p>
        {project.link && (
          <a className="btn btn-ink" href={project.link.href} target="_blank" rel="noopener noreferrer">
            Visit {project.link.label}
            <ArrowUpRightIcon />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
        {project.facts && (
          <dl className="facts">
            {project.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <div className="project-detail">
        <h4 className="detail-title">Key features</h4>
        <ul className="feature-list">
          {project.features.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className={`project node-${project.nodeKind}`} id={project.id}>
      <KindBadge project={project} />
      <h3 className="project-name">{project.name}</h3>
      <p className="project-summary">{project.summary}</p>
      <ul className="feature-list">
        {project.features.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
    </article>
  );
}
