import { describe, expect, it } from "vitest";
import { projects } from "@/data/projects";
import { surfaces } from "@/lib/activations";

describe("activation surfaces", () => {
  it("covers every featured project, so each one gets a layer in the 3D stack", () => {
    expect(Object.keys(surfaces).sort()).toEqual(projects.filter((p) => p.featured).map((p) => p.id).sort());
  });

  it.each(Object.entries(surfaces))("%s stays finite, visible and alive", (_, read) => {
    const sample = (t: number) =>
      Array.from({ length: 196 }, (_, n) => read((n % 14) / 13, Math.floor(n / 14) / 13, t));
    const [a, b] = [sample(1), sample(4)];
    [...a, ...b].forEach((level) => expect(Number.isFinite(level)).toBe(true));
    expect(Math.max(...a)).toBeGreaterThan(0.3);
    expect(Math.min(...a)).toBeGreaterThan(-0.2);
    expect(a).not.toEqual(b);
  });
});
