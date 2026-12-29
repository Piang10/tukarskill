// Pure rules and sample data for TukarSkill. No browser APIs here so it stays testable.

export const CATEGORIES = ["Desain", "Coding", "Bahasa", "Musik", "Akademik"] as const;
export type Category = (typeof CATEGORIES)[number];
export type SkillStatus = "Aktif" | "Menunggu";
export type RequestStatus = "Menunggu" | "Diterima" | "Ditolak";

export interface Skill {
  id: number;
  owner: string;
  name: string;
  category: Category;
  description: string;
  wants: string;
  status: SkillStatus;
}

export interface SwapRequest {
  id: number;
  skillId: number;
  from: string;
  offer: string;
  status: RequestStatus;
}

export interface AppData {
  skills: Skill[];
  requests: SwapRequest[];
  users: string[];
}

/** The student the demo signs in as. */
export const ME = "Andi";

export const SEED: AppData = {
  skills: [
    { id: 1, owner: "Andi", name: "Desain UI di Figma", category: "Desain", description: "Dari wireframe sampai prototipe klik untuk tugas aplikasi.", wants: "Python dasar", status: "Aktif" },
    { id: 2, owner: "Citra", name: "Python untuk pemula", category: "Coding", description: "Variabel, perulangan, sampai program kecil pertamamu.", wants: "Edit video", status: "Aktif" },
    { id: 3, owner: "Budi", name: "Gitar akustik", category: "Musik", description: "Kunci dasar dan lagu populer dalam 4 pertemuan.", wants: "Bahasa Inggris", status: "Aktif" },
    { id: 4, owner: "Dewi", name: "English Speaking", category: "Bahasa", description: "Latihan ngobrol santai untuk TOEFL dan presentasi.", wants: "Desain poster", status: "Aktif" },
    { id: 5, owner: "Eka", name: "Edit video CapCut", category: "Desain", description: "Potong, transisi, subtitle, ekspor untuk konten kampus.", wants: "Excel dasar", status: "Aktif" },
    { id: 6, owner: "Fajar", name: "Kalkulus dasar", category: "Akademik", description: "Limit, turunan, dan latihan soal ujian.", wants: "Gitar akustik", status: "Aktif" },
    { id: 7, owner: "Gita", name: "Rumus Excel", category: "Akademik", description: "VLOOKUP, pivot table, dan rekap nilai.", wants: "Kalkulus dasar", status: "Menunggu" },
  ],
  requests: [
    { id: 1, skillId: 1, from: "Citra", offer: "Python untuk pemula", status: "Menunggu" },
    { id: 2, skillId: 1, from: "Eka", offer: "Edit video CapCut", status: "Diterima" },
    { id: 3, skillId: 4, from: "Andi", offer: "Desain UI di Figma", status: "Menunggu" },
    { id: 4, skillId: 3, from: "Andi", offer: "Desain UI di Figma", status: "Ditolak" },
  ],
  users: ["Andi", "Budi", "Citra", "Dewi", "Eka", "Fajar", "Gita"],
};

export const findSkill = (data: AppData, id: number) => data.skills.find((s) => s.id === id);

/** Skills a student can offer in a swap: their own, approved by a moderator. */
export const activeSkillsOf = (data: AppData, who: string) =>
  data.skills.filter((s) => s.owner === who && s.status === "Aktif");

/** Cards shown in "Temukan": approved skills of others the student has not asked for yet. */
export const deckFor = (data: AppData, who: string) =>
  data.skills.filter(
    (s) =>
      s.status === "Aktif" &&
      s.owner !== who &&
      !data.requests.some((r) => r.skillId === s.id && r.from === who),
  );

export const incomingFor = (data: AppData, who: string) =>
  data.requests.filter((r) => findSkill(data, r.skillId)?.owner === who);

export const outgoingFor = (data: AppData, who: string) =>
  data.requests.filter((r) => r.from === who);

export const pendingModeration = (data: AppData) =>
  data.skills.filter((s) => s.status === "Menunggu");

export function requestSwap(
  data: AppData,
  input: { id: number; skillId: number; from: string; offer: string },
): AppData {
  return { ...data, requests: [...data.requests, { ...input, status: "Menunggu" }] };
}

export function answerRequest(
  data: AppData,
  id: number,
  status: Exclude<RequestStatus, "Menunggu">,
): AppData {
  return { ...data, requests: data.requests.map((r) => (r.id === id ? { ...r, status } : r)) };
}

/** A new skill always waits for a moderator before it shows up for others. */
export function addSkill(data: AppData, input: Omit<Skill, "status">): AppData {
  return { ...data, skills: [...data.skills, { ...input, status: "Menunggu" }] };
}

/** Approving publishes the skill; rejecting removes it. */
export function moderateSkill(data: AppData, id: number, approve: boolean): AppData {
  return {
    ...data,
    skills: approve
      ? data.skills.map((s) => (s.id === id ? { ...s, status: "Aktif" as const } : s))
      : data.skills.filter((s) => s.id !== id),
  };
}

export function summary(data: AppData) {
  const active = data.skills.filter((s) => s.status === "Aktif");
  const perCategory = CATEGORIES.map((c) => ({
    category: c,
    count: active.filter((s) => s.category === c).length,
  })).filter((x) => x.count > 0);
  return {
    students: data.users.length,
    activeSkills: active.length,
    successfulSwaps: data.requests.filter((r) => r.status === "Diterima").length,
    needModeration: pendingModeration(data).length,
    perCategory,
  };
}

/** Accepts only stored data with the expected shape; anything else falls back to the samples. */
export function parseStored(raw: string | null): AppData | null {
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    if (typeof v !== "object" || v === null) return null;
    const o = v as Partial<AppData>;
    if (!Array.isArray(o.skills) || !Array.isArray(o.requests) || !Array.isArray(o.users)) {
      return null;
    }
    const okSkills = o.skills.every(
      (s) =>
        typeof s?.id === "number" &&
        typeof s.owner === "string" &&
        typeof s.name === "string" &&
        (CATEGORIES as readonly string[]).includes(s.category),
    );
    const okReq = o.requests.every((r) => typeof r?.id === "number" && typeof r.from === "string");
    return okSkills && okReq ? (o as AppData) : null;
  } catch {
    return null;
  }
}
