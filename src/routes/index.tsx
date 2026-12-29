import { Link, createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Login } from "@/components/tukarskill/Login";
import { Moderation, Overview, Users } from "@/components/tukarskill/ModeratorScreens";
import { Discover, Inbox, MySkills } from "@/components/tukarskill/StudentScreens";
import { btnGhost } from "@/components/tukarskill/shared";
import { useTukarSkill } from "@/hooks/use-tukarskill";
import { ME, incomingFor, pendingModeration } from "@/lib/tukarskill";
import { cn } from "@/lib/utils";

const TITLE = "TukarSkill – Barter Keahlian Mahasiswa";
const DESCRIPTION =
  "Aku ajari kamu, kamu ajari aku. Tawarkan skill yang kamu kuasai, pilih skill yang ingin kamu pelajari, lalu belajar bareng tanpa biaya.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { peran?: string; tab?: string } => {
    const out: { peran?: string; tab?: string } = {};
    const peran = search["peran"];
    const tab = search["tab"];
    if (typeof peran === "string") out.peran = peran;
    if (typeof tab === "string") out.tab = tab;
    return out;
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const MENU = {
  mahasiswa: ["Temukan", "Skill", "Inbox"],
  moderator: ["Ringkasan", "Moderasi", "Pengguna"],
} as const;
type Role = keyof typeof MENU;

const ICON: Record<string, ReactNode> = {
  Temukan: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </>
  ),
  Skill: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
  Inbox: <path d="M4 5h16v11H4zM4 16l3 3h10l3-3" />,
  Ringkasan: <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />,
  Moderasi: (
    <>
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  Pengguna: (
    <>
      <circle cx="9" cy="8" r="4" />
      <path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 010 8" />
    </>
  ),
};

function Index() {
  const { peran, tab } = Route.useSearch();
  const { data, update, notify, toast } = useTukarSkill();
  const role: Role | null = peran === "mahasiswa" || peran === "moderator" ? peran : null;
  const tabs: readonly string[] = role ? MENU[role] : [];
  const page = tab && tabs.includes(tab) ? tab : (tabs[0] ?? "");

  const badge = (name: string) =>
    name === "Inbox"
      ? incomingFor(data, ME).filter((r) => r.status === "Menunggu").length
      : name === "Moderasi"
        ? pendingModeration(data).length
        : 0;

  const props = { data, update, notify };

  return (
    <div className="flex justify-center">
      <div className="flex min-h-screen w-full max-w-[440px] flex-col pt-[env(safe-area-inset-top,0)] min-[700px]:my-6 min-[700px]:min-h-[calc(100vh-48px)] min-[700px]:overflow-hidden min-[700px]:rounded-[36px] min-[700px]:border min-[700px]:border-border min-[700px]:bg-background/50">
        {!role ? (
          <Login />
        ) : (
          <>
            <header className="flex items-center justify-between px-5 pt-[18px] pb-1.5">
              <span className="text-2xl font-extrabold tracking-[-0.02em]">
                Tukar<span className="text-primary">Skill</span>
              </span>
              <Link to="/" search={{}} className={cn(btnGhost, "px-3.5 py-[7px]")}>
                Keluar
              </Link>
            </header>
            <main className="flex-1 px-5 pt-2 pb-[110px] min-[700px]:pb-5">
              {page === "Temukan" && <Discover {...props} />}
              {page === "Skill" && <MySkills {...props} />}
              {page === "Inbox" && <Inbox {...props} />}
              {page === "Ringkasan" && <Overview data={data} />}
              {page === "Moderasi" && <Moderation {...props} />}
              {page === "Pengguna" && <Users data={data} />}
            </main>
            <nav
              aria-label="Menu utama"
              className="fixed bottom-0 left-1/2 z-10 flex w-full max-w-[440px] -translate-x-1/2 justify-around border-t border-border bg-background/90 px-2 pt-2 pb-[calc(10px+env(safe-area-inset-bottom,0px))] backdrop-blur-lg min-[700px]:sticky min-[700px]:left-auto min-[700px]:translate-x-0"
            >
              {tabs.map((name) => {
                const n = badge(name);
                const on = name === page;
                return (
                  <Link
                    key={name}
                    to="/"
                    search={{ peran: role, tab: name }}
                    aria-current={on ? "page" : undefined}
                    className={cn(
                      "relative flex flex-col items-center gap-0.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-ring",
                      on ? "text-primary" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      {ICON[name]}
                    </svg>
                    {name}
                    {n > 0 && (
                      <span className="absolute top-0 right-2 min-w-[18px] rounded-full bg-pink px-[5px] text-[11px] leading-[18px] text-white">
                        <span className="sr-only">, </span>
                        {n}
                        <span className="sr-only"> menunggu</span>
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </>
        )}
      </div>
      <div aria-live="polite" role="status" className="pointer-events-none fixed bottom-[100px] left-1/2 z-20 w-max max-w-[90%] -translate-x-1/2">
        {toast && (
          <div key={toast.id} className="animate-card-in rounded-full bg-primary px-[18px] py-3 text-center font-extrabold text-primary-foreground shadow-deck">
            {toast.text}
          </div>
        )}
      </div>
    </div>
  );
}
