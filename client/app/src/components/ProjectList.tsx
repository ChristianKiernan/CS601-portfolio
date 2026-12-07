// The grid of project cards.
import type { Project } from '../../../../shared/types.ts';
import ProjectCard from './ProjectCard';

type ProjectListProps = {
  projects: Project[];
};

export default function ProjectList({ projects }: ProjectListProps) {
  return (
    <ul className="project-grid" role="list">
      {projects.map((project) => (
        <li key={project.id}>
          <ProjectCard project={project} />
        </li>
      ))}
    </ul>
  );
}
