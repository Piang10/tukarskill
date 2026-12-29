import { activeSkillsOf, moderateSkill, pendingModeration, summary, type AppData } from "@/lib/tukarskill";
import { cn } from "@/lib/utils";
import { Avatar, Empty, PageTitle, StatusTag, btnGhost, btnPrimary } from "./shared";

interface Props {
  data: AppData;
  update: (fn: (d: AppData) => AppData) => void;
  notify: (text: string) => void;
}

export function Overview({ data }: { data: AppData }) {
  const s = summary(data);
  const max = Math.max(1, ...s.perCategory.map((p) => p.count));
  const stats = [
    { value: s.students, label: "Mahasiswa" },
    { value: s.activeSkills, label: "Skill aktif" },
    { value: s.successfulSwaps, label: "Tukar berhasil" },
    { value: s.needModeration, label: "Perlu moderasi" },
  ];
  return (
    <>
      <PageTitle>Ringkasan</PageTitle>
      <dl className="my-3 grid grid-cols-2 gap-2.5">
        {stats.map((x) => (
          <div key={x.label} className="glass flex flex-col-reverse">
            <dt className="text-[13px] text-muted-foreground">{x.label}</dt>
            <dd className="text-[32px] leading-tight font-extrabold text-primary">{x.value}</dd>
          </div>
        ))}
      </dl>
      <div className="glass mb-3">
        <h3 className="mb-3 text-lg font-semibold">Skill per kategori</h3>
        {s.perCategory.length === 0 && <p className="text-muted-foreground">Belum ada skill aktif.</p>}
        {s.perCategory.map((p) => (
          <div key={p.category}>
            <div className="flex items-center justify-between gap-2.5">
              <span>{p.category}</span>
              <b>{p.count}</b>
            </div>
            <div className="mt-1 mb-3 h-2 overflow-hidden rounded-full bg-border">
              <i className="block h-full rounded-full" style={{ width: `${(p.count / max) * 100}%`, background: "var(--grad-bar)" }} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export function Moderation({ data, update, notify }: Props) {
  const pending = pendingModeration(data);
  return (
    <>
      <PageTitle>Moderasi</PageTitle>
      <p className="mb-3 text-muted-foreground">Setujui skill baru agar muncul untuk mahasiswa lain.</p>
      {pending.length === 0 && <Empty>Tidak ada skill yang menunggu.</Empty>}
      {pending.map((s) => (
        <div key={s.id} className="glass mb-3">
          <div className="flex items-center justify-between gap-2.5">
            <h3 className="min-w-0 text-lg font-semibold break-words">{s.name}</h3>
            <StatusTag status="Menunggu">{s.category}</StatusTag>
          </div>
          <p className="my-3.5 text-muted-foreground">{s.description}</p>
          <small className="text-muted-foreground">
            Oleh {s.owner}, ingin {s.wants}
          </small>
          <div className="mt-3 flex gap-2.5">
            <button
              type="button"
              className={cn(btnPrimary, "flex-1")}
              onClick={() => {
                update((d) => moderateSkill(d, s.id, true));
                notify("Skill disetujui.");
              }}
            >
              Setujui
            </button>
            <button
              type="button"
              className={cn(btnGhost, "flex-1")}
              onClick={() => {
                update((d) => moderateSkill(d, s.id, false));
                notify("Skill ditolak.");
              }}
            >
              Tolak
            </button>
          </div>
        </div>
      ))}
    </>
  );
}

export function Users({ data }: { data: AppData }) {
  return (
    <>
      <PageTitle>Pengguna</PageTitle>
      <ul className="mt-3">
        {data.users.map((n) => (
          <li key={n} className="glass mb-3 flex items-center justify-between gap-2.5">
            <span className="flex min-w-0 items-center gap-2.5">
              <Avatar name={n} />
              <b className="truncate">{n}</b>
            </span>
            <StatusTag status="Aktif">{activeSkillsOf(data, n).length} skill</StatusTag>
          </li>
        ))}
      </ul>
    </>
  );
}
