"use client";
import { useState } from "react";
import { newCase, SERIES } from "@/lib/model";
import { makeCase } from "@/lib/server/actions";
import { NotSaved } from "./ui";
import type { CaseChoice } from "./upload";

const NEW = "new:";
/** Where a figure goes: a case you have, a well-known series, or a name of your own. */
export function CasePicker({ cases, value }: { cases: CaseChoice[]; value?: string }) {
  const [at, setAt] = useState(value ?? cases[0]?.id ?? NEW);
  const have = new Map(cases.map((c) => [c.name.trim().toLowerCase(), c.id]));
  // a series that has just been built is now one of your cases
  const now = at.startsWith(NEW) ? (have.get(at.slice(NEW.length).toLowerCase()) ?? at) : at;
  return (
    <div>
      <label>
        Case
        <select name="case" value={now} onChange={(e) => setAt(e.target.value)}>
          {cases.length > 0 && (
            <optgroup label="Your cases">
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </optgroup>
          )}
          <optgroup label="Start a new case">
            <option value={NEW}>Type my own name</option>
            {SERIES.filter((s) => !have.has(s.toLowerCase())).map((s) => (
              <option key={s} value={NEW + s}>
                {s}
              </option>
            ))}
          </optgroup>
        </select>
      </label>
      {now === NEW && (
        <label>
          Name of the new case
          <input
            name="newcase"
            required
            autoFocus
            maxLength={40}
            placeholder="My pirates"
            autoComplete="off"
          />
        </label>
      )}
    </div>
  );
}

/** Reads the picker and builds the case first when it is a new one. */
export function useCaseChoice(cases: CaseChoice[]) {
  // kept, so that trying again after a failed save does not build the same case twice
  const [made] = useState(() => new Map<string, string>());
  return async (f: FormData): Promise<CaseChoice> => {
    const v = String(f.get("case"));
    if (!v.startsWith(NEW)) return { id: v, name: "" };
    const name = (v.slice(NEW.length) || String(f.get("newcase"))).trim();
    const key = name.toLowerCase();
    const id = cases.find((c) => c.name.trim().toLowerCase() === key)?.id ?? made.get(key);
    if (id) return { id, name };
    const r = await makeCase(newCase(name));
    if (!r.ok) throw new NotSaved(r.error);
    made.set(key, r.id!);
    return { id: r.id!, name };
  };
}
