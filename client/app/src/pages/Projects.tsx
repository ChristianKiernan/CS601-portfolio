// /app/projects: the project list.
import PageHero from '../components/PageHero';
import ProjectList from '../components/ProjectList';
import { PROJECTS_URL, isProjectList } from '../data';
import { useFetch } from '../hooks/useFetch';

export default function Projects() {
  const state = useFetch(PROJECTS_URL, isProjectList);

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
    content = <ProjectList projects={state.data} />;
  }

  return (
    <>
      <PageHero title="Projects">
        Things I've built and contributed to, with the code behind them.
      </PageHero>
      <div className="container app-page">{content}</div>
    </>
  );
}
