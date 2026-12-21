/**
 * Holds the page's height while a route streams in. Deliberately blank: most
 * routes are static and swap in within a frame or two, and a spinner there
 * reads as a flash of broken page.
 */
export default function Loading() {
  return (
    <div className="min-h-screen bg-slate-950" role="status">
      <span className="sr-only">Loading</span>
    </div>
  );
}
