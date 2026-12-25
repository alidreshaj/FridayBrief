/** Shown to a client whose link has expired or does not exist. */
export function LinkProblem({ lang, title, body }: { lang: string; title: string; body: string }) {
  return (
    <div lang={lang} className="relative mt-28 md:mt-52">
      {/* The broken version of the line that marks each section of a report. */}
      <span
        aria-hidden
        className="absolute top-6 right-full mr-5 hidden w-40 border-t border-dashed border-line-strong md:top-10 md:block"
      />
      <h1 className="max-w-[14em] font-serif text-[38px] leading-tight font-light tracking-tighter text-balance md:text-[62px]">
        {title}
      </h1>
      <p className="mt-6 max-w-[28em] font-serif text-xl leading-normal md:text-2xl">{body}</p>
    </div>
  );
}
