import { commitTitle } from "@/types/commits";
import type { Commit } from "@/types/models";
import { formatDay } from "./format";

/** Commits grouped by day. Expects them sorted by date, and keeps their order. */
export function CommitList({ commits }: { commits: Commit[] }) {
  if (commits.length === 0) return null;
  const days = Map.groupBy(commits, (commit) => formatDay(commit.committedAt));

  return (
    <div className="space-y-5">
      {[...days].map(([day, dayCommits]) => (
        <div key={day}>
          <p className="mb-2 text-sm text-ink-muted">{day}</p>
          <ul
            aria-label={`Commits on ${day}`}
            className="space-y-3 border-l border-line-strong pl-3.5 font-mono text-[13px] leading-5"
          >
            {dayCommits.map((commit) => (
              <li key={commit.id} className="wrap-anywhere">
                {commitTitle(commit.message)}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
