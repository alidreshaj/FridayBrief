import { afterEach, beforeEach, vi } from "vitest";
import { resetGitHub } from "./fakes/github";
import { resetStore } from "./fakes/repositories";

// The tests run the real services. Only what is outside of them is replaced, so no test
// ever reaches Supabase or GitHub.
vi.mock("@/repositories", () => import("./fakes/repositories"));
vi.mock("@/integrations/github", () => import("./fakes/github"));
vi.mock("@/services/current-user", () => ({ getCurrentUserId: async () => "ana" }));

beforeEach(() => {
  resetStore();
  resetGitHub();
  // Wednesday of the week that starts on Monday 28 December 2026.
  vi.useFakeTimers({ now: new Date("2026-12-30T10:00:00Z"), toFake: ["Date"] });
  // Failures are part of some tests. They should not fill the screen.
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});
