import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReportRow } from "@/components/report-row";
import { getReports } from "@/lib/server/data";
import { mustLogin } from "@/lib/server/viewer";

export const metadata: Metadata = { title: "Reports" };
/** For the site owner only (ADMIN_EMAILS). */
export default async function Page() {
  const me = await mustLogin();
  if (!me.isAdmin) notFound();
  const reports = await getReports(me);
  return (
    <>
      <h1>Reports</h1>
      {reports.length ? (
        <ul className="feed max-w-2xl">
          {reports.map((r) => (
            <ReportRow key={r.id} r={r} />
          ))}
        </ul>
      ) : (
        <p className="muted mt-6">Nothing to look at.</p>
      )}
    </>
  );
}
