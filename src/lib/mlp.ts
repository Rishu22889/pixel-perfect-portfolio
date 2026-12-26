/** A 2-6-6-1 network with tanh layers, trained by Adam. Small enough to learn between two frames. */

export interface Sample {
  x: number;
  y: number;
  label: 0 | 1;
}

export const LAYERS = [2, 6, 6, 1];
const RATE = 0.02;

export interface Network {
  /** weights[l][to][from]; the last entry of each row is the bias. */
  weights: number[][][];
  m: number[][][];
  v: number[][][];
  step: number;
}

export function createNetwork(random: () => number = Math.random): Network {
  const shape = (fill: (from: number) => number) =>
    LAYERS.slice(1).map((to, l) =>
      Array.from({ length: to }, () => Array.from({ length: LAYERS[l] + 1 }, () => fill(LAYERS[l]))),
    );
  return {
    weights: shape((from) => ((random() * 2 - 1) * 1.6) / Math.sqrt(from)),
    m: shape(() => 0),
    v: shape(() => 0),
    step: 0,
  };
}

/** Activations of every layer, input included. The last one is the probability of class 1. */
export function forward(net: Network, x: number, y: number) {
  const layers = [[x, y]];
  net.weights.forEach((rows, l) => {
    const input = layers[l];
    layers.push(
      rows.map((row) => {
        let sum = row[input.length];
        for (let i = 0; i < input.length; i++) sum += row[i] * input[i];
        return l === net.weights.length - 1 ? 1 / (1 + Math.exp(-sum)) : Math.tanh(sum);
      }),
    );
  });
  return layers;
}

/** One full-batch Adam step. Returns the mean cross-entropy before the update. */
export function train(net: Network, data: Sample[]) {
  if (!data.length) return 0;
  const grads = net.weights.map((rows) => rows.map((row) => row.map(() => 0)));
  let loss = 0;
  for (const { x, y, label } of data) {
    const act = forward(net, x, y);
    const p = act[act.length - 1][0];
    loss -= Math.log(Math.max(1e-7, label ? p : 1 - p));
    let delta = [p - label];
    for (let l = net.weights.length - 1; l >= 0; l--) {
      const input = act[l];
      const back = input.map(() => 0);
      net.weights[l].forEach((row, to) => {
        input.forEach((a, from) => {
          grads[l][to][from] += delta[to] * a;
          back[from] += delta[to] * row[from];
        });
        grads[l][to][input.length] += delta[to];
      });
      delta = back.map((d, i) => d * (1 - input[i] ** 2));
    }
  }
  net.step++;
  const fix1 = 1 - 0.9 ** net.step;
  const fix2 = 1 - 0.999 ** net.step;
  grads.forEach((rows, l) =>
    rows.forEach((row, to) =>
      row.forEach((sum, i) => {
        const g = sum / data.length;
        const m = (net.m[l][to][i] = 0.9 * net.m[l][to][i] + 0.1 * g);
        const v = (net.v[l][to][i] = 0.999 * net.v[l][to][i] + 0.001 * g * g);
        net.weights[l][to][i] -= (RATE * (m / fix1)) / (Math.sqrt(v / fix2) + 1e-8);
      }),
    ),
  );
  return loss / data.length;
}

export type Dataset = "rings" | "moons" | "corners";

export function makeData(kind: Dataset, random: () => number = Math.random): Sample[] {
  return Array.from({ length: 120 }, (_, i) => {
    const label = (i % 2) as 0 | 1;
    const jitter = () => (random() - 0.5) * 0.16;
    if (kind === "rings") {
      const angle = random() * Math.PI * 2;
      const radius = label ? 0.25 * Math.sqrt(random()) : 0.72;
      return { x: Math.cos(angle) * radius + jitter(), y: Math.sin(angle) * radius + jitter(), label };
    }
    if (kind === "moons") {
      const angle = random() * Math.PI;
      const flip = label ? -1 : 1;
      return {
        x: flip * (Math.cos(angle) * 0.55 - 0.25) + jitter(),
        y: flip * (Math.sin(angle) * 0.6 - 0.2) + jitter(),
        label,
      };
    }
    const sx = random() < 0.5 ? -1 : 1;
    const sy = label ? sx : -sx;
    return { x: sx * (0.15 + random() * 0.7), y: sy * (0.15 + random() * 0.7), label };
  });
}
