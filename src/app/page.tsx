/* eslint-disable @next/next/no-img-element -- small local pictures */
import Link from "next/link";
import { BrickTitle } from "@/components/brick-title";
import { CaseFrame } from "@/components/glass-case";
import { Icon } from "@/components/icon";
import { getViewer } from "@/lib/server/viewer";

const cast = "basil comet pocket pip thistle ember rani volt nova dash kingfisher zib".split(" ");
const Slot = ({ name, nth }: { name: string; nth?: number }) => (
  <span
    className={`slot hop ${nth === undefined ? "" : "drop"}`}
    style={{ "--wait": `${900 + (nth ?? 0) * 110}ms` } as React.CSSProperties}
  >
    <img src={`/figures/${name}.webp`} alt="" className="drawn" />
    <span className="stand" />
  </span>
);

export default async function Home() {
  const me = await getViewer();
  return (
    <>
      <section className="hero">
        <div>
          <h1>
            <span className="sr-only">Show off your minifigs.</span>
            <BrickTitle
              lines={[
                ["Show off", "coral"],
                ["your", "blue"],
                ["minifigs.", "blue"],
              ]}
            />
          </h1>
          <p>
            Every minifig has a story. Snap a photo, give it a spot behind glass, and let other collectors
            come and admire it.
          </p>
          <div className="row">
            <Link href={me ? "/dashboard" : "/signup"} className="b [--c:var(--grn)]">
              <Icon name={me ? "figure" : "plus"} />
              {me ? "Open my cases" : "Start my first case"}
            </Link>
            <Link href="/explore" className="b">
              <Icon name="eye" />
              Peek at other cases
            </Link>
          </div>
        </div>
        <CaseFrame
          color="yellow"
          label="Example case"
          right="12 figures"
          view="hall"
          rows={3}
          scene="city"
          doors={0}
        >
          {cast.map((k, i) => (
            <Slot key={k} name={k} nth={i} />
          ))}
        </CaseFrame>
      </section>
      <section className="how">
        <div>
          <div className="stage [background:linear-gradient(#cdb594_62%,#b2946d_62%)]">
            <img src="/figures/juniper.webp" alt="" className="h-[228px]" />
          </div>
          <h3>Snap it</h3>
          <p className="muted">Any plain wall or table will do.</p>
        </div>
        <div>
          <div className="stage [background:repeating-conic-gradient(#fff_0_25%,#e3edf8_0_50%)_0_0/28px_28px]">
            <img src="/figures/juniper.webp" alt="" className="h-[228px]" />
          </div>
          <h3>We lift it out</h3>
          <p className="muted">The table goes. Your figure stays.</p>
        </div>
        <div>
          <CaseFrame color="lilac" label="Magic" view="trio" rows={1} scene="castle">
            {["thistle", "juniper", "fern"].map((k) => (
              <Slot key={k} name={k} />
            ))}
          </CaseFrame>
          <h3>It drops into place</h3>
          <p className="muted">Give every crew its own case.</p>
        </div>
      </section>
      <footer className="muted mt-24 max-w-3xl text-[15px]">
        MiniVerse is an independent fan project. LEGO® is a trademark of the LEGO Group of companies, which
        does not sponsor, authorize or endorse this site. The figures on this page are our own designs.
      </footer>
    </>
  );
}
