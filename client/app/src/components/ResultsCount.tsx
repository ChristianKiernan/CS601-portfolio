/*
 * "Showing 2 of 3 projects tagged “Java”". A live region, so screen readers hear it
 * after each filter change. Shared by the project list and the learning log.
 */
type ResultsCountProps = {
  shown: number;
  total: number;
  noun: string; // plural, e.g. "projects"
  tag: string | null;
};

export default function ResultsCount({ shown, total, noun, tag }: ResultsCountProps) {
  return (
    <p className="results-count" role="status">
      Showing {shown} of {total} {noun}
      {tag && ` tagged “${tag}”`}
    </p>
  );
}
