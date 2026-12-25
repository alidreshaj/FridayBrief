// The single place that chooses where the data comes from.
// Services import from here, so moving to Supabase changes only this folder.
export { clientRepository, projectRepository } from "./supabase";
// Still sample data in memory; these move to Supabase next.
export { commitRepository, reportRepository, userRepository } from "./in-memory";
