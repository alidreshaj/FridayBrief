/** The first line of a commit message. The lines below it hold the details. */
export function commitTitle(message: string): string {
  return message.split("\n", 1)[0];
}
