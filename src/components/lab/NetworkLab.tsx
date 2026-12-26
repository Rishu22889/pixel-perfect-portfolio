import { useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { createNetwork, forward, LAYERS, makeData, train, type Dataset, type Sample } from '@/lib/mlp';
import { cn } from '@/lib/utils';
import { useCanvas } from './useCanvas';

const GRID = 44;
const CYAN = [70, 214, 245];
const VIOLET = [150, 96, 255];
const datasets: { id: Dataset; label: string }[] = [
  { id: 'rings', label: 'Rings' },
  { id: 'moons', label: 'Moons' },
  { id: 'corners', label: 'Corners' },
];

const rgb = ([r, g, b]: number[], alpha = 1) => `rgba(${r}, ${g}, ${b}, ${alpha})`;
const start = (kind: Dataset) => ({ net: createNetwork(), data: makeData(kind) });

const NetworkLab = () => {
  const still = !!useReducedMotion();
  const plane = useRef<HTMLCanvasElement>(null);
  const graph = useRef<HTMLCanvasElement>(null);
  const [kind, setKind] = useState<Dataset>('rings');
  const [running, setRunning] = useState(!still);
  const [paint, setPaint] = useState<0 | 1>(1);
  const [stats, setStats] = useState({ step: 0, loss: 0, p: 0.5 });
  const model = useRef<{ net: ReturnType<typeof createNetwork>; data: Sample[] }>();
  model.current ??= start(kind);
  const probe = useRef({ x: 0.1, y: 0.1 });
  const field = useRef<HTMLCanvasElement>();
  const tick = useRef(0);
  const flow = useRef(0);

  const reset = (next: Dataset = kind) => {
    model.current = start(next);
    setKind(next);
    setStats({ step: 0, loss: 0, p: 0.5 });
    if (!still) setRunning(true);
  };

  useCanvas(plane, (ctx, width, height) => {
    const { net, data } = model.current!;
    let loss = -1;
    // One step a frame, slow enough to watch the boundary bend into place.
    if (running) loss = train(net, data);

    if (!field.current) {
      field.current = document.createElement('canvas');
      field.current.width = field.current.height = GRID;
    }
    const small = field.current.getContext('2d')!;
    if (tick.current % 3 === 0) {
      const image = small.createImageData(GRID, GRID);
      for (let r = 0; r < GRID; r++) {
        for (let c = 0; c < GRID; c++) {
          const p = forward(net, (c / (GRID - 1)) * 2 - 1, 1 - (r / (GRID - 1)) * 2).at(-1)![0];
          const side = p > 0.5 ? CYAN : VIOLET;
          const sure = 0.06 + Math.abs(p - 0.5) * 0.85;
          image.data.set([7 + side[0] * sure, 9 + side[1] * sure, 20 + side[2] * sure, 255], (r * GRID + c) * 4);
        }
      }
      small.putImageData(image, 0, 0);
    }
    if (tick.current++ % 8 === 0) {
      const p = forward(net, probe.current.x, probe.current.y).at(-1)![0];
      setStats((s) => ({ step: net.step, loss: loss < 0 ? s.loss : loss, p }));
    }

    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(field.current, 0, 0, width, height);
    const px = (x: number) => ((x + 1) / 2) * width;
    const py = (y: number) => ((1 - y) / 2) * height;
    for (const d of data) {
      ctx.beginPath();
      // Two shapes, so the classes do not rely on colour.
      if (d.label) ctx.arc(px(d.x), py(d.y), 4, 0, Math.PI * 2);
      else ctx.rect(px(d.x) - 3.5, py(d.y) - 3.5, 7, 7);
      ctx.fillStyle = d.label ? 'rgb(214, 250, 255)' : 'rgb(214, 196, 255)';
      ctx.fill();
      ctx.strokeStyle = 'rgb(7, 9, 20)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    const { x, y } = probe.current;
    ctx.strokeStyle = 'rgb(255, 255, 255)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(px(x), py(y), 11, 0, Math.PI * 2);
    ctx.moveTo(px(x), py(y) - 17);
    ctx.lineTo(px(x), py(y) - 7);
    ctx.moveTo(px(x), py(y) + 7);
    ctx.lineTo(px(x), py(y) + 17);
    ctx.stroke();
  });

  useCanvas(graph, (ctx, width, height, seconds) => {
    const { net } = model.current!;
    const act = forward(net, probe.current.x, probe.current.y);
    if (!still) flow.current = (flow.current + seconds * 0.55) % 1;
    ctx.clearRect(0, 0, width, height);
    const node = (l: number, i: number) => ({
      x: 26 + (l / (LAYERS.length - 1)) * (width - 52),
      y: height / 2 + (i - (LAYERS[l] - 1) / 2) * Math.min(height / 6.4, 74),
    });

    net.weights.forEach((rows, l) =>
      rows.forEach((row, to) => {
        for (let from = 0; from < LAYERS[l]; from++) {
          const a = node(l, from);
          const b = node(l + 1, to);
          const signal = row[from] * act[l][from];
          const strength = Math.min(1, Math.abs(signal) / 1.6);
          const color = signal > 0 ? CYAN : VIOLET;
          ctx.strokeStyle = rgb(color, 0.1 + strength * 0.65);
          ctx.lineWidth = 0.6 + Math.min(3.5, Math.abs(row[from]) * 0.9);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          if (strength > 0.18) {
            // Pulses cross one layer after another, so the eye follows the forward pass.
            const t = flow.current * (LAYERS.length - 1) - l;
            if (t > 0 && t < 1) {
              ctx.fillStyle = rgb([235, 250, 255], strength);
              ctx.beginPath();
              ctx.arc(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 1.5 + strength * 2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      })
    );

    act.forEach((layer, l) =>
      layer.forEach((value, i) => {
        const { x, y } = node(l, i);
        const v = l === act.length - 1 ? value * 2 - 1 : value;
        ctx.beginPath();
        ctx.arc(x, y, l === act.length - 1 ? 17 : 12, 0, Math.PI * 2);
        ctx.fillStyle = 'rgb(12, 15, 32)';
        ctx.fill();
        ctx.fillStyle = rgb(v > 0 ? CYAN : VIOLET, Math.min(1, Math.abs(v)));
        ctx.fill();
        ctx.strokeStyle = 'rgba(200, 214, 255, 0.6)';
        ctx.lineWidth = 1.25;
        ctx.stroke();
      })
    );
  });

  const aim = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    probe.current = {
      x: ((e.clientX - box.left) / box.width) * 2 - 1,
      y: 1 - ((e.clientY - box.top) / box.height) * 2,
    };
  };

  const drop = () => model.current!.data.push({ ...probe.current, label: paint });

  const group = 'flex rounded border border-input p-1';
  const option = (on: boolean) =>
    cn(
      'flex min-h-10 items-center gap-2 rounded-[2px] px-3 font-semibold transition-colors sm:px-4',
      on ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
    );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => setRunning(!running)} className="btn-primary">
          {running ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
          {running ? 'Pause' : 'Train'}
        </button>
        <button onClick={() => reset()} className="btn-outline">
          <RotateCcw size={17} aria-hidden="true" /> Start over
        </button>
        <div role="group" aria-label="Dataset" className={group}>
          {datasets.map(({ id, label }) => (
            <button key={id} aria-pressed={kind === id} onClick={() => reset(id)} className={option(kind === id)}>
              {label}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Class of the points you add" className={group}>
          {([1, 0] as const).map((label) => (
            <button key={label} aria-pressed={paint === label} onClick={() => setPaint(label)} className={option(paint === label)}>
              <span aria-hidden="true" className={cn('h-3 w-3', label ? 'rounded-full bg-[rgb(20,150,190)]' : 'bg-[rgb(150,96,255)]')} />
              {label ? 'Circle' : 'Square'}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-7 grid items-center gap-8 md:grid-cols-2 lg:gap-14">
        <canvas
          ref={plane}
          tabIndex={0}
          role="img"
          aria-label="Input plane with two classes of points and the network's decision boundary. Arrow keys move the probe, Enter adds a point."
          data-cursor="Click to add a point"
          className="aspect-square w-full max-w-[32rem] touch-pan-y cursor-crosshair"
          onPointerMove={aim}
          onClick={drop}
          onPointerDown={aim}
          onKeyDown={(e) => {
            const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
            if (move) {
              e.preventDefault();
              const clamp = (v: number) => Math.min(1, Math.max(-1, v));
              probe.current = { x: clamp(probe.current.x + move[0] * 0.06), y: clamp(probe.current.y + move[1] * 0.06) };
            } else if (e.key === 'Enter') drop();
          }}
        />
        <div>
          <canvas ref={graph} aria-hidden="true" className="h-[17rem] w-full md:h-[23rem]" />
          <dl className="mt-5 grid grid-cols-3 gap-4 border-t pt-5">
            {[
              ['Steps', stats.step.toLocaleString('en-IN')],
              ['Loss', stats.loss.toFixed(3)],
              ['Circle here', `${Math.round(stats.p * 100)}%`],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse justify-end">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-mono text-xl md:text-2xl">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <p className="mt-6 max-w-[72ch] text-muted-foreground">
        Two hidden layers of six neurons learn to separate the shapes by gradient descent. Move over the plane to push a
        point through the network, and add points to make its job harder.
      </p>
    </div>
  );
};

export default NetworkLab;
