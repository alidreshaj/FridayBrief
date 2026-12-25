/** The client page has no menu: a client only sees their report. */
export default function ClientPageLayout({ children }: LayoutProps<"/r/[token]">) {
  return (
    <main className="flex-1 overflow-x-clip bg-sheet px-7 pt-11 pb-16 md:pr-20 md:pl-[13vw] print:bg-white print:p-0">
      <div className="max-w-[1100px]">{children}</div>
    </main>
  );
}
