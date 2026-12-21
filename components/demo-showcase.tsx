import DemoCard from "@/components/demo-card";
import { liveDemos } from "@/lib/content";

/** Every live demo as a ruled index. The surrounding SectionShell supplies the heading. */
export default function DemoShowcase() {
  return (
    <ul className="grid gap-x-10 border-b border-slate-700 sm:grid-cols-2">
      {liveDemos.map((demo) => (
        <li key={demo.id}>
          <DemoCard demo={demo} />
        </li>
      ))}
    </ul>
  );
}
