import { LinkProblem } from "@/components/link-problem";

/** In English, because an unknown link does not tell us the client's language. */
export default function InvalidLink() {
  return (
    <LinkProblem
      lang="en"
      title="This link doesn’t open a report."
      body="Check that you copied the whole address. If it still doesn’t work, ask the person who sent it for a new link."
    />
  );
}
