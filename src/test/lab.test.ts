import { describe, expect, it } from "vitest";
import { projects } from "@/data/projects";
import { createNetwork, forward, makeData, train, type Dataset } from "@/lib/mlp";
import { fft, meanWait, schedule, spectrogram, synthesize } from "@/lib/speech";

const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

describe("mlp", () => {
  it.each<Dataset>(["rings", "moons", "corners"])("learns %s", (kind) => {
    const random = seeded(42);
    const net = createNetwork(random);
    const data = makeData(kind, random);
    const first = train(net, data);
    for (let i = 0; i < 600; i++) train(net, data);
    const right = data.filter((d) => Math.round(forward(net, d.x, d.y)[3][0]) === d.label).length;
    expect(train(net, data)).toBeLessThan(first / 3);
    expect(right / data.length).toBeGreaterThan(0.93);
  });
});

describe("speech", () => {
  it("finds a pure tone in the right bin", () => {
    const re = Float32Array.from({ length: 256 }, (_, i) => Math.sin((2 * Math.PI * 20 * i) / 256));
    const im = new Float32Array(256);
    fft(re, im);
    const power = Array.from({ length: 128 }, (_, i) => Math.hypot(re[i], im[i]));
    expect(power.indexOf(Math.max(...power))).toBe(20);
  });

  it("is silent before the first word and voiced inside it", () => {
    const frames = spectrogram(synthesize());
    expect(Math.max(...frames[0])).toBe(0);
    expect(Math.max(...frames[Math.floor((0.28 * 8000) / 64)])).toBeGreaterThan(0.5);
  });

  it("never speaks a chunk before its Hindi is heard, and waits less in monotonic order", () => {
    for (const order of ["natural", "monotonic"] as const) {
      const chunks = schedule(order);
      chunks.forEach((c, i) => {
        expect(c.wait).toBeGreaterThan(0);
        if (i) expect(c.start).toBeGreaterThanOrEqual(chunks[i - 1].end);
      });
    }
    expect(meanWait("monotonic")).toBeLessThan(meanWait("natural"));
  });
});

describe("projects", () => {
  it("has unique ids", () => {
    expect(new Set(projects.map((p) => p.id)).size).toBe(projects.length);
  });
});
