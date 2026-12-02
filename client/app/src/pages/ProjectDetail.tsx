/*
 * /app/projects/:id: one project's diagram, highlights and tech, plus live GitHub stats.
 * Uses the same cached fetch as the list, so coming from the list costs no new request.
 */
import { Link, useParams } from 'react-router';
import { assetUrl } from '../assetUrl';
import Icon from '../components/Icon';
import PageHero from '../components/PageHero';
import RepoStats from '../components/RepoStats';
import { PROJECTS_URL, isProjectList } from '../data';
import { useFetch } from '../hooks/useFetch';

function BackLink() {
  return (
    <p className="back-link">
      {/* No space after the arrow: .text-link's hover underline would run under it */}
      <Link className="text-link text-link-back" to="/app/projects">
        <span aria-hidden="true">←</span>All projects
      </Link>
    </p>
  );
}

export default function ProjectDetail() {
  const { id } = useParams();
  const state = useFetch(PROJECTS_URL, isProjectList);

  if (state.status !== 'success') {
    return (
      <>
        <PageHero title="Project" />
        <div className="container app-page">
          {state.status === 'loading' ? (
            <p role="status">Loading project…</p>
          ) : (
            <p className="error-text">Sorry, this project couldn't load.</p>
          )}
          <BackLink />
        </div>
      </>
    );
  }

  const project = state.data.find((p) => p.id === id);

  if (!project) {
    return (
      <>
        <PageHero eyebrow="Project" title="Project not found">
          There's no project at this address.
        </PageHero>
        <div className="container app-page">
          <BackLink />
        </div>
      </>
    );
  }

  const { image } = project;

  return (
    <>
      <PageHero eyebrow={project.kind} title={project.title}>
        {project.summary}
      </PageHero>

      {/*
        * Two columns from 960px (project.css): the diagram and "What I did" on the left,
        * Tech and GitHub in a sidebar beside them. On phones: diagram, What I did, Tech,
        * GitHub, then the back link.
        */}
      <div className="container app-page project-detail">
        <div className="project-main">
          {image && (
            <figure className="project-figure">
              <img
                src={assetUrl(image.full)}
                alt={image.alt}
                width={image.width}
                height={image.height}
                decoding="async"
              />
              <figcaption>
                How it fits together.
                <span className="figure-zoom">
                  {' '}<a href={assetUrl(image.full)}>Open the diagram full size</a>
                </span>
              </figcaption>
            </figure>
          )}

          <section className="ribbon-card tone-1" aria-labelledby="highlights-title">
            <h2 className="ribbon" id="highlights-title">What I did</h2>
            <ul className="highlights">
              {project.highlights.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </section>
        </div>

        <div className="project-side">
          <section className="ribbon-card tone-3" aria-labelledby="tech-title">
            <h2 className="ribbon" id="tech-title">Tech</h2>
            <ul className="chip-list" role="list">
              {project.tech.map((item) => (
                <li key={item} className="chip">{item}</li>
              ))}
            </ul>
          </section>

          <aside className="ribbon-card tone-3" aria-labelledby="repo-title">
            <h2 className="ribbon" id="repo-title">On GitHub</h2>
            <RepoStats repo={project.repo} />
            <a className="button button-secondary button-block" href={`https://github.com/${project.repo}`}>
              <Icon id="github" className="icon icon-brand" />
              View the code
            </a>
          </aside>
        </div>

        <BackLink />
      </div>
    </>
  );
}