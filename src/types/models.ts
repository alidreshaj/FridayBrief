// Mirrors the database diagram in docs/. Property names are camelCase;
// database columns use snake_case (userId -> user_id).

export type User = {
  id: string;
  name: string;
  email: string;
  githubUsername: string;
  createdAt: string;
};

export type Client = {
  id: string;
  userId: string;
  name: string;
  /** Language code of the reports, for example "de". */
  language: string;
  createdAt: string;
};

export type Project = {
  id: string;
  clientId: string;
  repoName: string;
  /** Whether its commits go into new reports. */
  inReports: boolean;
  createdAt: string;
};

export type Commit = {
  id: string;
  projectId: string;
  sha: string;
  message: string;
  committedAt: string;
};

export type ReportStatus = "draft" | "approved" | "sent";

export type ReportContent = {
  summary: string;
  sections: ReportSection[];
};

export type ReportSection = {
  title: string;
  items: string[];
};

export type Report = {
  id: string;
  clientId: string;
  /** Monday of the reported week, as YYYY-MM-DD. */
  weekStart: string;
  content: ReportContent;
  status: ReportStatus;
  /** Null until the report gets a link for the client. */
  shareToken: string | null;
  expiresAt: string | null;
};

/** What a client sees through a link. Once the link has expired, the text is no longer included. */
export type SharedReport = { language: string; authorName: string; expiresAt: string } & (
  | { expired: false; clientName: string; weekStart: string; content: ReportContent }
  | { expired: true }
);
