import { useState, type FormEvent } from "react";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  CATEGORIES,
  ME,
  activeSkillsOf,
  addSkill,
  answerRequest,
  deckFor,
  findSkill,
  incomingFor,
  outgoingFor,
  requestSwap,
  type AppData,
  type Category,
} from "@/lib/tukarskill";
import { cn } from "@/lib/utils";
import { Avatar, BigCard, Empty, PageTitle, StatusTag, SwapRow, btnGhost, btnPrimary, fieldCls } from "./shared";

interface Props {
  data: AppData;
  update: (fn: (d: AppData) => AppData) => void;
  notify: (text: string) => void;
}

const selectContentCls = "rounded-[14px] border-border";
const selectItemCls = "rounded-[10px] py-2 text-[15px]";

export function Discover({ data, update, notify }: Props) {
  const [idx, setIdx] = useState(0);
  const [offer, setOffer] = useState("");
  const deck = deckFor(data, ME);
  const mine = activeSkillsOf(data, ME);
  const card = deck[idx];
  const chosen = mine.find((m) => m.name === offer)?.name ?? mine[0]?.name ?? "";

  return (
    <>
      <PageTitle>Temukan skill</PageTitle>
      <div className="mt-3 flex items-center gap-2.5 rounded-[14px] border border-primary/35 bg-primary/10 px-3.5 py-2.5 text-sm">
        <span aria-hidden="true">💡</span>
        <span>
          Kartu{" "}
          <b>
            {deck.length ? Math.min(idx + 1, deck.length) : 0} dari {deck.length}
          </b>
          . Suka skill ini? Pilih skillmu lalu tekan <b>Ajukan tukar</b>. Kurang cocok? Tekan ✕.
        </span>
      </div>
      <div className="relative isolate my-3.5">
        <div aria-hidden="true" className="absolute inset-x-[-8px] top-4 bottom-[-12px] -z-10 rounded-[30px] border border-border bg-card" />
        {card ? (
          <BigCard
            key={card.id}
            skill={card}
            actions={
              mine.length ? (
                <>
                  <small className="text-white/70">Skill yang kamu tawarkan sebagai gantinya:</small>
                  <div className="mt-1 mb-2.5">
                    <Select value={chosen} onValueChange={setOffer}>
                      <SelectTrigger
                        aria-label="Skill yang kamu tawarkan"
                        className="h-auto w-full rounded-[14px] border-transparent bg-black/30 px-3.5 py-[11px] text-[15px] text-white shadow-none"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className={selectContentCls}>
                        {mine.map((m) => (
                          <SelectItem key={m.id} value={m.name} className={selectItemCls}>
                            {m.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      aria-label="Lewati"
                      onClick={() => setIdx((i) => i + 1)}
                      className="size-12 shrink-0 cursor-pointer rounded-full bg-white/20 text-xl transition hover:bg-white/30 focus-visible:outline-2 focus-visible:outline-white"
                    >
                      &#10005;
                    </button>
                    <button
                      type="button"
                      className={cn(btnPrimary, "min-w-0 flex-1 px-[18px] py-3")}
                      onClick={() => {
                        update((d) => requestSwap(d, { id: Date.now(), skillId: card.id, from: ME, offer: chosen }));
                        notify("Permintaan terkirim! Pantau statusnya di Inbox.");
                      }}
                    >
                      Ajukan tukar
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    aria-label="Lewati"
                    onClick={() => setIdx((i) => i + 1)}
                    className="size-12 shrink-0 cursor-pointer rounded-full bg-white/20 text-xl transition hover:bg-white/30"
                  >
                    &#10005;
                  </button>
                  <small className="text-white">Tambahkan skill aktif dulu di tab Skill.</small>
                </div>
              )
            }
          />
        ) : (
          <div className="glass px-5 py-[50px] text-center">
            <h3 className="text-lg font-semibold">
              {deck.length ? "Semua skill sudah kamu lihat" : "Belum ada skill baru untukmu"}
            </h3>
            <p className="my-3.5 text-muted-foreground">Cek tab Inbox untuk status tukarmu.</p>
            {deck.length > 0 && (
              <button type="button" className={btnPrimary} onClick={() => setIdx(0)}>
                Mulai lagi
              </button>
            )}
          </div>
        )}
      </div>
      {deck.length > 0 && (
        <div className="mt-5 flex justify-center gap-1.5" aria-hidden="true">
          {deck.map((s, i) => (
            <i key={s.id} className={cn("h-2 rounded-full", i === idx ? "w-[22px] bg-primary" : "w-2 bg-border")} />
          ))}
        </div>
      )}
    </>
  );
}

export function MySkills({ data, update, notify }: Props) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category>("Desain");
  const [description, setDescription] = useState("");
  const [wants, setWants] = useState("");
  const mine = data.skills.filter((s) => s.owner === ME);

  function submit(e: FormEvent) {
    e.preventDefault();
    const n = name.trim();
    const d = description.trim();
    const w = wants.trim();
    if (!n || !d || !w) return;
    update((prev) => addSkill(prev, { id: Date.now(), owner: ME, name: n, category, description: d, wants: w }));
    setName("");
    setDescription("");
    setWants("");
    notify("Skill terkirim, menunggu persetujuan moderator.");
  }

  return (
    <>
      <PageTitle>Skill saya</PageTitle>
      <p className="mb-3 text-muted-foreground">
        Tulis skill yang bisa kamu ajarkan. Setelah disetujui moderator, skillmu muncul di tab Temukan.
      </p>
      <form className="glass mb-3 grid gap-2.5" onSubmit={submit}>
        <h3 className="text-lg font-semibold">Tawarkan skill baru</h3>
        <input className={fieldCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama skill" aria-label="Nama skill" maxLength={60} required />
        <Select value={category} onValueChange={(v) => setCategory(CATEGORIES.find((c) => c === v) ?? "Desain")}>
          <SelectTrigger aria-label="Kategori" className="h-auto rounded-[14px] border-border bg-card px-3.5 py-[11px] text-[15px] shadow-none">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className={selectContentCls}>
            {CATEGORIES.map((c) => (
              <SelectItem key={c} value={c} className={selectItemCls}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <textarea className={fieldCls} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Deskripsi singkat" aria-label="Deskripsi" maxLength={160} required />
        <input className={fieldCls} value={wants} onChange={(e) => setWants(e.target.value)} placeholder="Skill yang kamu inginkan" aria-label="Skill diinginkan" maxLength={60} required />
        <button type="submit" className={btnPrimary}>
          Kirim untuk disetujui
        </button>
      </form>
      {mine.length === 0 && <Empty>Kamu belum menawarkan skill apa pun.</Empty>}
      {mine.map((s) => (
        <div key={s.id} className="glass mb-3">
          <div className="flex items-center justify-between gap-2.5">
            <h3 className="min-w-0 text-lg font-semibold break-words">{s.name}</h3>
            <StatusTag status={s.status} />
          </div>
          <p className="mt-1.5 text-muted-foreground">{s.description}</p>
          <SwapRow left={s.category} right={`Ingin ${s.wants}`} alignRight />
        </div>
      ))}
    </>
  );
}

export function Inbox({ data, update, notify }: Props) {
  const incoming = incomingFor(data, ME);
  const outgoing = outgoingFor(data, ME);
  const answer = (id: number, status: "Diterima" | "Ditolak") => {
    update((d) => answerRequest(d, id, status));
    notify(`Permintaan ${status.toLowerCase()}.`);
  };

  return (
    <>
      <PageTitle>Inbox</PageTitle>
      <p className="text-muted-foreground">Terima permintaan orang lain untuk mulai belajar bareng.</p>
      <h3 className="mt-3.5 mb-2.5 text-lg font-semibold">Permintaan masuk</h3>
      {incoming.length === 0 && <Empty>Belum ada permintaan masuk.</Empty>}
      {incoming.map((r) => (
        <div key={r.id} className="glass mb-3">
          <div className="flex items-center gap-2.5">
            <Avatar name={r.from} />
            <div className="min-w-0">
              <b>{r.from}</b>
              <br />
              <small className="text-muted-foreground">ingin {findSkill(data, r.skillId)?.name}</small>
            </div>
          </div>
          <SwapRow left="Menawarkan" right={r.offer} />
          {r.status === "Menunggu" ? (
            <div className="flex gap-2.5">
              <button type="button" className={cn(btnPrimary, "flex-1")} onClick={() => answer(r.id, "Diterima")}>
                Terima
              </button>
              <button type="button" className={cn(btnGhost, "flex-1")} onClick={() => answer(r.id, "Ditolak")}>
                Tolak
              </button>
            </div>
          ) : (
            <StatusTag status={r.status} />
          )}
        </div>
      ))}
      <h3 className="mt-[18px] mb-2.5 text-lg font-semibold">Permintaan saya</h3>
      {outgoing.length === 0 && <Empty>Belum ada permintaan.</Empty>}
      {outgoing.map((r) => {
        const s = findSkill(data, r.skillId);
        return (
          <div key={r.id} className="glass mb-3 flex items-center justify-between gap-2.5">
            <div className="min-w-0">
              <b>{s ? s.name : "Skill dihapus"}</b>
              <br />
              <small className="text-muted-foreground">
                dari {s ? s.owner : "-"}, kamu tawarkan {r.offer}
              </small>
            </div>
            <StatusTag status={r.status} />
          </div>
        );
      })}
    </>
  );
}
