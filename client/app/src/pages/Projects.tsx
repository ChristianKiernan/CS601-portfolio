/*
 * /app/projects: the project list with a tag filter.
 * This page owns the filter state (lifted state) and shares it with two sibling children:
 * FilterPanel shows and changes it, ProjectList uses it to choose which cards to show.
 */
import { useState } from 'react';
import FilterPanel from '../components/FilterPanel';
import PageHero from '../components/PageHero';
import ProjectList from '../components/ProjectList';
import { PROJECTS_URL, isProjectList, tagsByUse } from '../data';
import { useFetch } from '../hooks/useFetch';

export default function Projects() {
  const state = useFetch(PROJECTS_URL, isProjectList);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  let content;
  if (state.status === 'loading') {
    content = <p role="status">Loading projects…</p>;
  } else if (state.status === 'error') {
    content = (
      <p className="error-text">
        Sorry, the projects couldn't load. You can still find them on{' '}
        <a href="https://github.com/ChristianKiernan">my GitHub</a>.
      </p>
    );
  } else {
    content = (
      <>
        <FilterPanel tags={tagsByUse(state.data)} selected={selectedTag} onSelect={setSelectedTag} />
        <ProjectList projects={state.data} selectedTag={selectedTag} />
      </>
    );
  }

  return (
    <>
      <PageHero title="Projects">
        Things I've built and contributed to, with the code behind them.
      </PageHero>
      <div className="container app-page projects-page">{content}</div>
    </>
  );
}
