/** Without text, because the client's language is not known yet. */
export default function Loading() {
  return <div aria-busy className="h-1 w-24 animate-pulse bg-line motion-reduce:animate-none" />;
}
