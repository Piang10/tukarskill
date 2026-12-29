import { describe, expect, it } from "vitest";

import { ME, SEED, addSkill, answerRequest, deckFor, moderateSkill, requestSwap } from "@/lib/tukarskill";

describe("TukarSkill rules", () => {
  it("shows only approved skills of others that the student has not asked for", () => {
    // Andi owns #1, already asked for #3 and #4, and #7 still waits for a moderator.
    expect(deckFor(SEED, ME).map((s) => s.id)).toEqual([2, 5, 6]);
  });

  it("removes a skill from the deck once a swap is requested, as a waiting request", () => {
    const next = requestSwap(SEED, { id: 99, skillId: 2, from: ME, offer: "Desain UI di Figma" });
    expect(deckFor(next, ME).map((s) => s.id)).toEqual([5, 6]);
    expect(next.requests.at(-1)?.status).toBe("Menunggu");
  });

  it("keeps a new skill hidden from others until a moderator approves it", () => {
    const added = addSkill(SEED, { id: 50, owner: ME, name: "Fotografi", category: "Desain", description: "Dasar kamera.", wants: "Gitar" });
    expect(deckFor(added, "Citra").some((s) => s.id === 50)).toBe(false);
    expect(deckFor(moderateSkill(added, 50, true), "Citra").some((s) => s.id === 50)).toBe(true);
  });

  it("deletes a skill the moderator rejects", () => {
    expect(moderateSkill(SEED, 7, false).skills.some((s) => s.id === 7)).toBe(false);
  });

  it("records the owner's answer to a request", () => {
    expect(answerRequest(SEED, 1, "Diterima").requests.find((r) => r.id === 1)?.status).toBe("Diterima");
  });
});
