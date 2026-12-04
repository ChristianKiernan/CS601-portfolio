// e.g. "Showing 3 of 12 entries tagged “Java”": shared by Projects and the Learning Log.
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
