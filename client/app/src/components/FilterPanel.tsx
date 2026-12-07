/*
 * Tag filter for the Learning Log. It holds no state: the parent (LearningLog) owns the
 * selected tag and passes it down, and this component reports clicks back up (lifted state).
 */
type FilterPanelProps = {
  tags: string[];
  selected: string | null; // null = show all
  onSelect: (tag: string | null) => void;
};

export default function FilterPanel({ tags, selected, onSelect }: FilterPanelProps) {
  const options: { label: string; value: string | null }[] = [
    { label: 'All', value: null },
    ...tags.map((tag) => ({ label: tag, value: tag })),
  ];

  return (
    <div className="filter-panel" role="group" aria-labelledby="filter-label">
      <p id="filter-label" className="filter-label">Filter by tag</p>
      <ul className="filter-list" role="list">
        {options.map(({ label, value }) => (
          <li key={label}>
            <button
              type="button"
              className="filter-button"
              aria-pressed={selected === value}
              onClick={() => onSelect(value)}
            >
              {label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
