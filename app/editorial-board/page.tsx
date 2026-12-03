import type { Metadata } from "next";
import { Rule } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Editorial Board",
  description: "The editors of The Manila Collegian for Academic Year 2025–2026.",
};

type Member = { role: string; name: string; course?: string };

const EXECUTIVE_BOARD: Member[] = [
  { role: "Editor-in-Chief", name: "Casandra Peñaverde", course: "IV - BA Political Science" },
  { role: "Managing Editor", name: "Chester Leangee Datoon", course: "IV - BS Pharmacy" },
  { role: "Associate Editor for Internals", name: "Benedict Ballaran", course: "IV - BA Political Science" },
  { role: "Associate Editor for Externals", name: "Justine Antonie Wagan", course: "III - BA Organizational Communication" },
  { role: "Asst. Managing Editor", name: "Lian Gabrielle Inlong", course: "II - BS Public Health" },
  { role: "Asst. Assoc. Editor for Externals", name: "Angel Vera Egama", course: "II - BS Biochemistry" },
];

const SECTION_EDITORS: Member[] = [
  { role: "News Editor", name: "Axel John Cainglet", course: "II - BA Political Science" },
  { role: "Features Editor", name: "Rachelle Lara Montes", course: "II - BA Political Science" },
  { role: "Culture Editor", name: "Bea de Guzman", course: "IV - BA Behavioral Science" },
  { role: "Graphics Editor", name: "Carl Dexter Donor", course: "IV - BS Pharmacy" },
  { role: "Multimedia Editor", name: "Arman John Quitoriano", course: "IV - BA Organizational Communication" },
];

export default function EditorialBoardPage() {
  return (
    <main className="max-w-4xl mx-auto px-6 py-24">
      <header className="mb-20">
        <h1 className="text-5xl md:text-6xl font-serif font-black mb-4 tracking-tighter">Editorial Board</h1>
        <p className="text-xs font-sans font-black uppercase tracking-[0.3em] text-brand">Academic Year 2025–2026</p>
      </header>

      <section className="mb-20">
        <SectionHeader title="Executive Board" />
        <div className="grid md:grid-cols-2 gap-x-12 gap-y-10">
          {EXECUTIVE_BOARD.map((m) => (
            <BoardMember key={m.role} {...m} />
          ))}
        </div>
      </section>

      <section className="mb-20">
        <SectionHeader title="Section Editors" />
        <div className="grid md:grid-cols-3 gap-x-8 gap-y-10">
          {SECTION_EDITORS.map((m) => (
            <BoardMember key={m.role} {...m} />
          ))}
        </div>
      </section>
    </main>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-4 mb-10">
      <h2 className="text-[10px] font-sans font-black uppercase tracking-[0.2em] text-subtle whitespace-nowrap">{title}</h2>
      <Rule className="bg-line-soft" />
    </div>
  );
}

function BoardMember({ role, name, course }: Member) {
  return (
    <div className="min-w-0">
      <p className="text-[9px] font-sans font-black uppercase tracking-widest text-brand mb-1">{role}</p>
      <p className="text-2xl font-serif font-bold leading-tight break-words">{name}</p>
      {course && <p className="text-[10px] font-sans font-bold uppercase tracking-widest text-subtle mt-1">{course}</p>}
    </div>
  );
}
