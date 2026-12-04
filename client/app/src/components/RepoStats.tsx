/*
 * Live stats for one GitHub repository (the external API on the detail page).
 * GitHub limits visitors to 60 requests an hour, so in the case of potential failure,
 * a plain repo link is shown instead.
 */
import { isRepoStats, repoStatsUrl } from '../data';
import { useFetch } from '../hooks/useFetch';

const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const numberFormat = new Intl.NumberFormat('en-US');

type RepoStatsProps = {
  repo: string; // "owner/name"
};

export default function RepoStats({ repo }: RepoStatsProps) {
  const state = useFetch(repoStatsUrl(repo), isRepoStats);

  if (state.status === 'loading') {
    return <p className="repo-stats-note" role="status">Loading GitHub stats…</p>;
  }

  if (state.status === 'error') {
    return <p className="repo-stats-note">GitHub stats are unavailable right now.</p>;
  }

  const { stargazers_count, forks_count, open_issues_count, language, pushed_at } = state.data;
  const stats = [
    { label: 'Stars', value: numberFormat.format(stargazers_count) },
    { label: 'Forks', value: numberFormat.format(forks_count) },
    { label: 'Open issues', value: numberFormat.format(open_issues_count) },
    { label: 'Main language', value: language ?? '—' },
    { label: 'Last push', value: <time dateTime={pushed_at}>{dateFormat.format(new Date(pushed_at))}</time> },
  ];

  return (
    <dl className="repo-stats">
      {stats.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
