// The single place that chooses where the data comes from. Services import from here.
export {
  clientRepository,
  commitRepository,
  projectRepository,
  reportRepository,
  scheduleRepository,
  userRepository,
} from "./supabase";
