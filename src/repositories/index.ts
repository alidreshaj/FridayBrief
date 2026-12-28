import { createRepositories } from "./supabase";
import { createJobClient, createSupabaseClient } from "./supabase-client";

// The single place that chooses where the data comes from. Services import from here.

/** For the signed-in user, who only reaches their own rows. */
export const {
  clientRepository,
  commitRepository,
  projectRepository,
  reportRepository,
  scheduleRepository,
  userRepository,
} = createRepositories(createSupabaseClient);

/** For the scheduled job, which reaches the rows of every user. Never use it for a page or a form. */
export const jobRepositories = createRepositories(createJobClient);
