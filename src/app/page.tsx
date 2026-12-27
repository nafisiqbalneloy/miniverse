/* eslint-disable @next/next/no-img-element -- small local pictures */
import Link from "next/link";
import { BrickTitle } from "@/components/brick-title";
import { CaseFrame } from "@/components/glass-case";
import { getViewer } from "@/lib/server/viewer";

const cast = "basil comet pocket pip thistle ember rani volt nova dash kingfisher zib".split(" ");
const Slot = ({ name }: { name: string }) => (
  <span className="slot">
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
            Take a photo of your figure and put it in your own glass case. Anyone can visit, look around and
            like the ones they love.
          </p>
          <div className="row">
            <Link href={me ? "/dashboard" : "/signup"} className="b [--c:var(--grn)]">
              {me ? "Open my cases" : "Start my first case"}
            </Link>
            <Link href="/explore" className="b">
              Look at collections
            </Link>
          </div>
        </div>
        <CaseFrame color="yellow" label="Example case" right="12 figures" view="hall" rows={3}>
          {cast.map((k) => (
            <Slot key={k} name={k} />
          ))}
        </CaseFrame>
      </section>
      <section className="how">
        <div>
          <div className="stage [background:linear-gradient(#cdb594_62%,#b2946d_62%)]">
            <img src="/figures/juniper.webp" alt="" className="h-[228px]" />
          </div>
          <h3>Take a photo</h3>
          <p className="muted">A plain wall or table works best.</p>
        </div>
        <div>
          <div className="stage [background:repeating-conic-gradient(#fff_0_25%,#e3edf8_0_50%)_0_0/28px_28px]">
            <img src="/figures/juniper.webp" alt="" className="h-[228px]" />
          </div>
          <h3>We cut out the figure</h3>
          <p className="muted">The table disappears, the figure stays.</p>
        </div>
        <div>
          <CaseFrame color="lilac" label="Magic" view="trio" rows={1}>
            {["thistle", "juniper", "fern"].map((k) => (
              <Slot key={k} name={k} />
            ))}
          </CaseFrame>
          <h3>It lands in your case</h3>
          <p className="muted">Make a case for each theme you collect.</p>
        </div>
      </section>
      <footer className="muted mt-24 max-w-3xl text-[15px]">
        MiniVerse is an independent fan project. LEGO® is a trademark of the LEGO Group of companies, which
        does not sponsor, authorize or endorse this site. The figures on this page are our own designs.
      </footer>
    </>
  );
}
