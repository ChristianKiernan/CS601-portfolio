// Any URL no route matches (on GitHub Pages this includes missing main pages, via 404.html).
import PageHero from '../components/PageHero';

export default function NotFound() {
  return (
    <>
      <PageHero eyebrow="404" title="Page not found">
        That page doesn't exist or has moved.
      </PageHero>
      <div className="container app-page">
        <p><a className="text-link" href={import.meta.env.BASE_URL}>Back to the home page</a></p>
      </div>
    </>
  );
}
