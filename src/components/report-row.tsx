"use client";
import Link from "next/link";
import { closeReport } from "@/lib/server/actions";
import type { Report } from "@/lib/server/data";
import { FigPicture } from "./glass-case";
import { Sure, useSave } from "./ui";

export function ReportRow({ r }: { r: Report }) {
  const { busy, save } = useSave();
  return (
    <li>
      {r.fig ? <FigPicture fig={r.fig} small /> : <span />}
      <div className="min-w-0 wrap-anywhere">
        <p>{r.reason}</p>
        <p className="muted mb-4">
          About{" "}
          <Link className="link" href={r.fig ? `/case/${r.fig.caseId}` : `/u/${r.about}`}>
            @{r.about}
            {r.fig && `, ${r.fig.name}`}
          </Link>
          , sent by @{r.from}
        </p>
        <div className="row">
          <button
            type="button"
            className="b"
            disabled={busy}
            onClick={() => save(() => closeReport(r.id, false))}
          >
            Close report
          </button>
          {r.fig && (
            <Sure ask="Delete for good?" busy={busy} onYes={() => save(() => closeReport(r.id, true))}>
              Delete figure
            </Sure>
          )}
        </div>
      </div>
    </li>
  );
}
