'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="loading-workspace">
      <h1>Let’s try that again.</h1>
      <p>Something interrupted your workspace.</p>
      <button className="button primary" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
