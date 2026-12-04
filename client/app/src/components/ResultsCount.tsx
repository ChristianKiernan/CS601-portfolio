/*
 * Shared component for showing how many results are currently displayed, out of the total number of results,
 * and which tag is being filtered on (if any).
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
