// The filtered grid of project cards, with a live result count.
import type { Project } from '../../../../shared/types.ts';
import ProjectCard from './ProjectCard';
import ResultsCount from './ResultsCount';

type ProjectListProps = {
  projects: Project[];
  selectedTag: string | null; // null = all
};

export default function ProjectList({ projects, selectedTag }: ProjectListProps) {
  const shown = selectedTag ? projects.filter((project) => project.tags.includes(selectedTag)) : projects;

  return (
    <>
      <ResultsCount shown={shown.length} total={projects.length} noun="projects" tag={selectedTag} />

      {shown.length > 0 ? (
        <ul className="project-grid" role="list">
          {shown.map((project) => (
            <li key={project.id}>
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      ) : (
        <p>No projects with that tag yet.</p>
      )}
    </>
  );
}
