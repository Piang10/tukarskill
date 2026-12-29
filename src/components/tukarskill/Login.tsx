import { Link } from "@tanstack/react-router";

import { cn } from "@/lib/utils";
import { btnGhost, btnPrimary } from "./shared";

const STEPS = [
  "Tawarkan skill yang kamu kuasai",
  "Pilih skill yang ingin kamu pelajari",
  "Disetujui, lalu belajar bareng",
];

export function Login() {
  return (
    <main className="flex flex-1 flex-col justify-center gap-3.5 px-6 py-10">
      <div
        aria-hidden="true"
        className="mb-2.5 grid size-[150px] place-items-center rounded-full shadow-orb"
        style={{ background: "var(--grad-orb)" }}
      >
        <svg viewBox="0 0 64 64" className="size-[78px] fill-none stroke-background" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 24h34M39 14l10 10-10 10" />
          <path d="M50 41H16M25 31 15 41l10 10" />
        </svg>
      </div>
      <h1 className="mt-2 mb-1.5 text-[44px] leading-[1.1] font-extrabold tracking-[-0.02em]">
        Tukar
        <br />
        Skill<span className="text-primary">.</span>
      </h1>
      <p className="my-3 text-muted-foreground">
        Aku ajari kamu, kamu ajari aku. Barter keahlian antar mahasiswa tanpa biaya.
      </p>
      <ol className="grid gap-2">
        {STEPS.map((s, i) => (
          <li key={s} className="flex items-center gap-3 rounded-[14px] border border-border bg-card px-3.5 py-2.5">
            <b className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
              {i + 1}
            </b>
            {s}
          </li>
        ))}
      </ol>
      <Link to="/" search={{ peran: "mahasiswa" }} className={cn(btnPrimary, "mt-1 block w-full py-[15px] text-center")}>
        Masuk sebagai Mahasiswa (Andi)
      </Link>
      <Link to="/" search={{ peran: "moderator" }} className={cn(btnGhost, "block w-full py-[15px] text-center")}>
        Masuk sebagai Moderator
      </Link>
    </main>
  );
}
