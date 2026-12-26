// The single place that chooses where the data comes from. Services import from here.
export {
  clientRepository,
  commitRepository,
  projectRepository,
  reportRepository,
  userRepository,
} from "./supabase";
