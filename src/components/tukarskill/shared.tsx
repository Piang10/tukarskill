import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import type { Category, Skill } from "@/lib/tukarskill";

export const btnBase =
  "cursor-pointer rounded-[14px] border border-border bg-card px-3.5 py-[11px] font-semibold text-foreground transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]";
export const btnPrimary = cn(btnBase, "border-transparent bg-primary font-extrabold text-primary-foreground");
export const btnGhost = cn(btnBase, "bg-transparent hover:bg-card");
export const fieldCls =
  "w-full rounded-[14px] border border-border bg-card px-3.5 py-[11px] text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring";

const GRADIENT: Record<Category, string> = {
  Desain: "var(--grad-desain)",
  Coding: "var(--grad-coding)",
  Bahasa: "var(--grad-bahasa)",
  Musik: "var(--grad-musik)",
  Akademik: "var(--grad-akademik)",
};
const GLYPH: Record<Category, string> = {
  Desain: "\u25D0",
  Coding: "</>",
  Bahasa: "Aa",
  Musik: "\u266B",
  Akademik: "\u03A3",
};

export function Avatar({ name }: { name: string }) {
  return (
    <div
      aria-hidden="true"
      className="grid size-11 shrink-0 place-items-center rounded-full font-extrabold text-primary-foreground"
      style={{ background: `var(--avatar-${name.charCodeAt(0) % 5})` }}
    >
      {name.charAt(0)}
    </div>
  );
}

export function StatusTag({ status, children }: { status: string; children?: ReactNode }) {
  const ok = status === "Diterima" || status === "Aktif";
  const wait = status === "Menunggu";
  return (
    <span
      className={cn(
        "shrink-0 rounded-full px-[11px] py-[3px] text-xs font-semibold",
        ok ? "bg-primary/20 text-primary" : wait ? "bg-pink/20 text-pink" : "bg-border",
      )}
    >
      {children ?? status}
    </span>
  );
}

export function SwapRow({ left, right, alignRight }: { left: string; right: string; alignRight?: boolean }) {
  return (
    <div className="my-2.5 flex items-center gap-2 rounded-[14px] bg-foreground/5 px-3 py-[9px] text-sm">
      <span>{left}</span>
      <em className="text-lg not-italic text-primary" aria-hidden="true">
        &#8644;
      </em>
      <b className={cn("min-w-0 flex-1", alignRight && "text-right")}>{right}</b>
    </div>
  );
}

export function PageTitle({ children }: { children: ReactNode }) {
  return <h1 className="mt-2 mb-1.5 text-[30px] leading-[1.1] font-extrabold tracking-[-0.02em]">{children}</h1>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="glass mb-3 text-muted-foreground">{children}</div>;
}

export function BigCard({ skill, actions }: { skill: Skill; actions?: ReactNode }) {
  return (
    <article
      key={skill.id}
      className="animate-card-in relative flex min-h-[400px] flex-col justify-between overflow-hidden rounded-[30px] p-6 text-white shadow-deck"
      style={{ background: GRADIENT[skill.category] }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[30px] -right-2.5 text-[190px] leading-none font-extrabold opacity-[0.18]"
      >
        {GLYPH[skill.category]}
      </span>
      <div className="relative">
        <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-[13px] font-semibold">
          {skill.category}
        </span>
        <h2 className="mt-3.5 mb-2 text-[32px] leading-[1.05] font-extrabold tracking-[-0.02em] break-words">
          {skill.name}
        </h2>
        <p>{skill.description}</p>
      </div>
      <div className="relative mt-5">
        <div className="flex items-center gap-2.5">
          <Avatar name={skill.owner} />
          <div className="min-w-0">
            <b>{skill.owner}</b>
            <br />
            <small className="text-white/80">menawarkan skill ini</small>
          </div>
        </div>
        <div className="my-3.5 rounded-2xl bg-black/30 px-3.5 py-3">
          <small className="text-white/70">Sebagai gantinya ingin</small>
          <b className="block text-[19px]">{skill.wants}</b>
        </div>
        {actions}
      </div>
    </article>
  );
}
