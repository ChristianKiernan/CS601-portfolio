/*
 * One project in the list. The title link is stretched over the whole card (CSS ::after),
 * so the card is one big click target but only one link for keyboard and screen-reader users.
 * The thumbnail is a small PNG of the project's diagram; the full-size diagram, with a
 * proper description, is a separate page, distinct to each project.
 */
import { Link } from 'react-router';
import type { Project } from '../../../../shared/types.ts';
import { assetUrl } from '../assetUrl';

type ProjectCardProps = {
  project: Project;
};

export default function ProjectCard({ project }: ProjectCardProps) {
  const { id, title, kind, summary, tech, image } = project;

  return (
    <article className="card project-card">
      {image && (
        /*
         * alt="" on purpose: the card's title already names the project, and the diagram is
         * described in full on the detail page. A second description would cause screen
         * readers repeat it before every title in the list.
         */
        <img
          className="project-thumb"
          src={assetUrl(image.thumb)}
          alt=""
          width={640}
          height={360}
          loading="lazy"
          decoding="async"
        />
      )}
      <p className="project-kind">{kind}</p>
      <h2>
        <Link to={`/app/projects/${id}`}>{title}</Link>
      </h2>
      <p className="project-summary">{summary}</p>
      <ul className="chip-list" role="list" aria-label="Technologies">
        {tech.map((item) => (
          <li key={item} className="chip">{item}</li>
        ))}
      </ul>
    </article>
  );
}
