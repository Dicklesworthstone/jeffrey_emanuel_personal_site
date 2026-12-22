/** Blank on purpose: a spinner here reads as a flash of broken page. */
export default function Loading() {
  return (
    <div className="min-h-screen bg-slate-950" role="status">
      <span className="sr-only">Loading</span>
    </div>
  );
}
