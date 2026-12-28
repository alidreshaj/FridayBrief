"use client";

import { useState, useSyncExternalStore, useTransition } from "react";
import { saveScheduleAction } from "@/app/(app)/schedule/actions";
import { nextScheduledDate, SCHEDULE_DAYS, type Schedule } from "@/types/schedule";
import { formatDayAndMonth, formatHour } from "./format";
import { ScheduleStamp } from "./schedule-stamp";
import { primaryButton, secondaryButton } from "./styles";

type Props = {
  /** Null when the user never saved a schedule. */
  saved: Schedule | null;
  /** The time when the page was opened. The server and the browser must use the same one. */
  now: string;
};

export function ScheduleForm({ saved, now }: Props) {
  const [day, setDay] = useState(saved?.day ?? 5);
  const [hour, setHour] = useState(saved?.hour ?? 17);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Only the browser knows the user's time zone, so it is null while the server renders.
  const browserTimeZone = useSyncExternalStore(neverChanges, readTimeZone, () => null);
  const timeZone = browserTimeZone ?? saved?.timeZone ?? "UTC";

  const isOn = saved?.enabled ?? false;
  const changed =
    day !== saved?.day || hour !== saved.hour || (browserTimeZone !== null && browserTimeZone !== saved.timeZone);
  const dayName = SCHEDULE_DAYS.find((option) => option.day === day)!.name;
  const dateOf = (option: number) => nextScheduledDate({ day: option, hour, timeZone }, new Date(now));

  function save(enabled: boolean) {
    startTransition(async () => {
      const result = await saveScheduleAction({ enabled, day, hour, timeZone });
      startTransition(() => setError(result));
    });
  }

  return (
    <div className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_18.5rem] xl:gap-14">
      <div className="rounded-[3px] bg-sheet shadow-sheet">
        <div className="flex flex-col-reverse rounded-t-[3px] bg-envelope gap-x-8 gap-y-6 px-5 pt-5 pb-9 md:flex-row md:items-end md:justify-between md:px-11 md:pt-9 md:pb-12">
          <p className="font-serif text-[42px] leading-[1.05] font-light tracking-tighter md:pb-2 md:text-[58px]">
            Every {dayName}
            <br />
            at <span className="tabular-nums">{formatHour(hour)}</span>
          </p>
          <div className="w-75 max-w-full self-end md:w-95 md:shrink">
            <ScheduleStamp dayName={dayName} date={dateOf(day)} hour={hour} postmarked={isOn && !changed} />
          </div>
        </div>

        <div className="grid gap-10 px-5 py-8 md:px-11 md:py-10">
          <fieldset>
            <legend className="mb-3 font-medium">Day</legend>
            <div className="grid grid-cols-3 divide-x divide-line rounded border border-line-strong">
              {SCHEDULE_DAYS.map((option) => (
                <label
                  key={option.day}
                  className="min-w-0 cursor-pointer px-3 py-3.5 transition-colors first:rounded-l-[3px] last:rounded-r-[3px] hover:bg-hover has-checked:bg-emerald has-checked:text-sheet has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-emerald md:px-5"
                >
                  <input
                    type="radio"
                    name="day"
                    value={option.day}
                    checked={day === option.day}
                    onChange={() => setDay(option.day)}
                    className="sr-only"
                  />
                  <span className="block font-serif text-xl leading-tight tracking-tight md:text-[26px]">{option.name}</span>
                  <span className="mt-1 block text-sm">{formatDayAndMonth(dateOf(option.day))}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
              <label htmlFor="hour" className="font-medium">
                Hour
              </label>
              <span className="text-sm text-ink-muted">{browserTimeZone && timeZoneName(browserTimeZone)}</span>
            </div>
            <input
              id="hour"
              type="range"
              min={0}
              max={23}
              value={hour}
              onChange={(event) => setHour(event.target.valueAsNumber)}
              aria-valuetext={formatHour(hour)}
              className="hour-slider"
            />
            {/* The marks line up with the middle of the slider's handle. */}
            <div aria-hidden className="flex justify-between px-3.5 text-sm text-ink-muted tabular-nums">
              {Array.from({ length: 24 }, (_, mark) => (
                <span key={mark} className="flex w-0 flex-col items-center gap-1.5">
                  <span className={`w-px ${mark % 6 === 0 ? "h-2.5 bg-ink-muted" : "h-1.5 bg-line-strong"}`} />
                  {mark % 6 === 0 && formatHour(mark)}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <aside className="flex flex-col gap-3.5 self-start xl:sticky xl:top-6">
        <div aria-live="polite" className="flex flex-col gap-3.5">
          <h2 className="font-serif text-[25px] tracking-tight">
            {isOn ? "Automatic drafts are on" : "Automatic drafts are off"}
          </h2>
          <p className="text-ink-soft">
            {!isOn && "Turn this on and your drafts are waiting when you finish the week."}
            {isOn && changed && "Save your changes to use the new time."}
            {isOn && !changed && `Next drafts: ${dayName} ${formatDayAndMonth(dateOf(day))} at ${formatHour(hour)}.`}
          </p>
        </div>
        <p className="text-ink-soft">
          FridayBrief collects the week’s commits and writes a draft for each client. Clients see nothing until you
          approve.
        </p>
        {error && (
          <p role="alert" className="font-medium text-error">
            {error}
          </p>
        )}
        {(!isOn || changed) && (
          <button type="button" disabled={pending} onClick={() => save(true)} className={`${primaryButton} mt-2`}>
            {isOn ? "Save changes" : "Turn on"}
          </button>
        )}
        {isOn && (
          <button type="button" disabled={pending} onClick={() => save(false)} className={`${secondaryButton} min-h-13`}>
            Turn off
          </button>
        )}
      </aside>
    </div>
  );
}

const neverChanges = () => () => {};
const readTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

/** For example "Central European Time". */
function timeZoneName(timeZone: string): string | undefined {
  return new Intl.DateTimeFormat("en-GB", { timeZone, timeZoneName: "longGeneric" })
    .formatToParts()
    .find((part) => part.type === "timeZoneName")?.value;
}
