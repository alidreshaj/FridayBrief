"use client";

import { useRef, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";

type Props = {
  /** Names the group for screen readers, for example the repository. */
  label: string;
  points: string[];
  onChange: (points: string[]) => void;
  language: string;
  readOnly: boolean;
  invalid: boolean;
};

/** The bullet points of one section, each in its own row. Empty rows are dropped when the report is saved. */
export function PointsField({ label, points, onChange, language, readOnly, invalid }: Props) {
  const list = useRef<HTMLDivElement>(null);

  /** Replaces one row with zero or more rows, then puts the cursor in the given row. */
  function replaceRow(index: number, rows: string[], focusIndex: number, cursor: number) {
    // The new rows must be on the page before one of them can get the cursor.
    flushSync(() => onChange(points.toSpliced(index, 1, ...rows)));
    const row = list.current?.querySelectorAll("textarea")[focusIndex];
    row?.focus();
    row?.setSelectionRange(cursor, cursor);
  }

  function handleKey(event: KeyboardEvent<HTMLTextAreaElement>, index: number) {
    if (readOnly || event.nativeEvent.isComposing) return;
    const { value, selectionStart, selectionEnd } = event.currentTarget;

    if (event.key === "Enter") {
      event.preventDefault();
      replaceRow(index, [value.slice(0, selectionStart), value.slice(selectionEnd)], index + 1, 0);
    } else if (event.key === "Backspace" && value === "" && points.length > 1) {
      event.preventDefault();
      const previous = Math.max(index - 1, 0);
      replaceRow(index, [], previous, index > 0 ? points[previous].length : 0);
    }
  }

  return (
    <div
      ref={list}
      role="group"
      aria-label={label}
      className={`divide-y divide-line rounded border bg-sheet ${invalid ? "border-2 border-error" : "border-line-strong"}`}
    >
      {points.map((point, index) => (
        <textarea
          key={index}
          aria-label={`Point ${index + 1}`}
          aria-invalid={invalid || undefined}
          lang={language}
          rows={1}
          readOnly={readOnly}
          value={point}
          // Pasted text can have several lines: each one becomes a point.
          onChange={(event) => onChange(points.toSpliced(index, 1, ...event.target.value.split("\n")))}
          onKeyDown={(event) => handleKey(event, index)}
          className="block field-sizing-content w-full resize-none bg-transparent px-3.5 py-4 font-serif text-xl leading-normal -outline-offset-3"
        />
      ))}
    </div>
  );
}
