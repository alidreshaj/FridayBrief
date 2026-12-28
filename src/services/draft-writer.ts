import { commitTitle } from "@/types/commits";
import type { Commit, Project, ReportContent } from "@/types/models";

/**
 * Writes the first text of a report, with one section per repository.
 * For now every commit becomes a point that the developer rewrites. Later the AI does this step.
 */
export function writeDraft(work: { project: Project; commits: Commit[] }[]): ReportContent {
  return {
    summary: "",
    sections: work
      .filter(({ commits }) => commits.length > 0)
      .map(({ project, commits }) => ({
        title: project.repoName,
        items: commits.map((commit) => commitTitle(commit.message).trim()).filter(Boolean),
      })),
  };
}
