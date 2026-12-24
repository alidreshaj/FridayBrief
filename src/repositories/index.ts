// The single place that chooses the implementations (instead of a DI container).
// Services import from here, so switching to Supabase changes only this folder.
export {
  clientRepository,
  commitRepository,
  projectRepository,
  reportRepository,
  userRepository,
} from "./in-memory";
