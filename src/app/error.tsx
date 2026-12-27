"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <>
      <h1>This page did not load</h1>
      <p className="mt-4 mb-7">Nothing you saved is lost. Try again in a moment.</p>
      <button type="button" className="b [--c:var(--grn)]" onClick={reset}>
        Try again
      </button>
    </>
  );
}
