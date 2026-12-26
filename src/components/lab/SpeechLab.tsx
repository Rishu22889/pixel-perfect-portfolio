import { useEffect, useMemo, useRef, useState } from 'react';
import { Mic, Pause, Play, Square } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { heat, hindi, schedule, spectrogram, synthesize, SAMPLE_RATE, SPEECH_END } from '@/lib/speech';
import { cn } from '@/lib/utils';
import { useCanvas } from './useCanvas';

const WAVE = 0.34;
const english = schedule('monotonic');
/** The axis ends just after the last English word. */
const DURATION = 5.4;

/** The spectrogram as a small bitmap, one pixel per bin, stretched when drawn. */
function paint(frames: Float32Array[]) {
  const canvas = document.createElement('canvas');
  canvas.width = frames.length;
  canvas.height = frames[0].length;
  const ctx = canvas.getContext('2d')!;
  const image = ctx.createImageData(canvas.width, canvas.height);
  frames.forEach((row, x) =>
    row.forEach((level, bin) => {
      const at = ((canvas.height - 1 - bin) * canvas.width + x) * 4;
      image.data.set([...heat(level), 255], at);
    })
  );
  ctx.putImageData(image, 0, 0);
  return canvas;
}

interface Live {
  stream: MediaStream;
  context: AudioContext;
  analyser: AnalyserNode;
  bitmap: HTMLCanvasElement;
  levels: number[];
}

const stopLive = (live: Live | null) => {
  live?.stream.getTracks().forEach((track) => track.stop());
  live?.context.close();
};

const SpeechLab = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = !!useReducedMotion();
  const sample = useMemo(() => {
    const signal = synthesize();
    return { signal, bitmap: paint(spectrogram(signal)) };
  }, []);

  const [playing, setPlaying] = useState(!still);
  const [time, setTime] = useState(still ? DURATION : 0);
  const clock = useRef(time);
  const live = useRef<Live | null>(null);
  const [mic, setMic] = useState<'off' | 'asking' | 'on' | 'denied'>('off');
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      stopLive(live.current);
      live.current = null;
    };
  }, []);

  const seek = (seconds: number) => {
    clock.current = Math.min(DURATION, Math.max(0, seconds));
    setTime(clock.current);
  };

  const startMic = async () => {
    setMic('asking');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) return stream.getTracks().forEach((track) => track.stop());
      const context = new AudioContext();
      const analyser = context.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.3;
      context.createMediaStreamSource(stream).connect(analyser);
      const bitmap = document.createElement('canvas');
      bitmap.width = 400;
      // Speech lives below about 5 kHz, so the empty top of the range is left out.
      bitmap.height = Math.min(analyser.frequencyBinCount, Math.round((5000 / (context.sampleRate / 2)) * analyser.frequencyBinCount));
      live.current = { stream, context, analyser, bitmap, levels: [] };
      setMic('on');
    } catch {
      if (mounted.current) setMic('denied');
    }
  };

  const stopMic = () => {
    stopLive(live.current);
    live.current = null;
    setMic('off');
  };

  useCanvas(canvas, (ctx, width, height, seconds) => {
    const waveHeight = height * WAVE;
    const middle = waveHeight / 2;
    ctx.fillStyle = 'rgb(7, 9, 20)';
    ctx.fillRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = true;

    const source = live.current;
    if (source) {
      const { analyser, bitmap, levels } = source;
      const wave = new Uint8Array(analyser.fftSize);
      const bins = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteTimeDomainData(wave);
      analyser.getByteFrequencyData(bins);
      levels.push(wave.reduce((peak, v) => Math.max(peak, Math.abs(v - 128)), 0) / 128);
      if (levels.length > bitmap.width) levels.shift();

      const b = bitmap.getContext('2d')!;
      b.drawImage(bitmap, -1, 0);
      const column = b.createImageData(1, bitmap.height);
      for (let y = 0; y < bitmap.height; y++) column.data.set([...heat(bins[bitmap.height - 1 - y] / 235), 255], y * 4);
      b.putImageData(column, bitmap.width - 1, 0);

      ctx.fillStyle = 'rgb(98, 142, 255)';
      const step = width / bitmap.width;
      levels.forEach((level, i) => {
        const h = Math.max(1, level * waveHeight * 0.95);
        ctx.fillRect(width - (levels.length - i) * step, middle - h / 2, Math.max(1, step * 0.7), h);
      });
      ctx.drawImage(bitmap, 0, waveHeight, width, height - waveHeight);
      return;
    }

    if (playing) {
      const next = clock.current + seconds;
      seek(next >= DURATION + 0.8 ? 0 : next);
      if (next >= DURATION) clock.current = next >= DURATION + 0.8 ? 0 : next;
    }

    const speech = width * (SPEECH_END / DURATION);
    const now = (Math.min(clock.current, DURATION) / DURATION) * width;
    const per = (SAMPLE_RATE * SPEECH_END) / speech;
    for (let x = 0; x < speech; x += 2) {
      let peak = 0;
      for (let i = Math.floor(x * per); i < (x + 2) * per; i += 3) peak = Math.max(peak, Math.abs(sample.signal[i] ?? 0));
      const h = Math.max(1, Math.min(1, peak * 0.9) * waveHeight * 0.9);
      ctx.fillStyle = x <= now ? 'rgb(70, 214, 245)' : 'rgb(56, 66, 110)';
      ctx.fillRect(x, middle - h / 2, 1.4, h);
    }

    ctx.globalAlpha = 0.22;
    ctx.drawImage(sample.bitmap, 0, waveHeight, speech, height - waveHeight);
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, waveHeight, now, height);
    ctx.clip();
    ctx.drawImage(sample.bitmap, 0, waveHeight, speech, height - waveHeight);
    ctx.restore();

    ctx.fillStyle = 'rgb(240, 252, 255)';
    ctx.fillRect(Math.min(now, width - 1), 0, 1, height);
  });

  const scrub = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    setPlaying(false);
    seek(((e.clientX - box.left) / box.width) * DURATION);
  };

  const listening = mic === 'on';

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {listening ? (
          <button onClick={stopMic} className="btn-primary">
            <Square size={16} aria-hidden="true" /> Stop microphone
          </button>
        ) : (
          <>
            <button onClick={() => setPlaying(!playing)} className="btn-outline">
              {playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
              {playing ? 'Pause' : 'Play'}
            </button>
            <button onClick={startMic} disabled={mic === 'asking'} className="btn-primary">
              <Mic size={17} aria-hidden="true" /> Use my voice
            </button>
          </>
        )}
        <p className="text-muted-foreground max-sm:w-full" role="status">
          {listening && 'Say something. The audio never leaves this page.'}
          {mic === 'asking' && 'Waiting for microphone permission.'}
          {mic === 'denied' && 'No microphone available. Allow access in your browser settings to try it.'}
          {mic === 'off' && 'Drag across the signal to move through time.'}
        </p>
      </div>

      <div
        role={listening ? undefined : 'slider'}
        tabIndex={listening ? undefined : 0}
        aria-label={listening ? undefined : 'Position in the sample sentence'}
        aria-valuemin={listening ? undefined : 0}
        aria-valuemax={listening ? undefined : DURATION}
        aria-valuenow={listening ? undefined : Math.round(time * 10) / 10}
        aria-valuetext={listening ? undefined : `${time.toFixed(1)} seconds`}
        data-cursor={listening ? undefined : 'Drag'}
        className="relative mt-6 touch-pan-y select-none"
        onPointerDown={(e) => {
          if (listening) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          scrub(e);
        }}
        onPointerMove={(e) => !listening && e.buttons > 0 && scrub(e)}
        onKeyDown={(e) => {
          const step = { ArrowRight: 0.2, ArrowUp: 0.2, ArrowLeft: -0.2, ArrowDown: -0.2 }[e.key];
          if (listening || !step) return;
          e.preventDefault();
          setPlaying(false);
          seek(clock.current + step);
        }}
      >
        <canvas ref={canvas} className="block h-[19rem] w-full md:h-[23rem]" aria-hidden="true" />
        <span className="pointer-events-none absolute right-0 top-1 text-sm text-muted-foreground">Waveform</span>
        <span className="pointer-events-none absolute right-0 top-[36%] text-sm text-muted-foreground">
          Spectrogram, 0 to {listening ? 5 : SAMPLE_RATE / 2000} kHz
        </span>
      </div>

      {listening ? (
        <p className="mt-6 max-w-[60ch] text-lg text-muted-foreground">
          The bright horizontal bands are formants, the resonances that make one vowel different from another. Try holding
          “aaa”, then “eee”.
        </p>
      ) : (
        <div className="mt-6 space-y-3">
          <p lang="hi" className="flex flex-wrap gap-x-3 text-2xl font-semibold md:text-3xl">
            {hindi.map((c) => (
              <span key={c.text} className={cn('transition-colors duration-200', time >= c.start ? 'text-foreground' : 'text-foreground/20')}>
                {c.text}
              </span>
            ))}
          </p>
          <p className="flex flex-wrap gap-x-2.5 text-2xl font-semibold md:text-3xl">
            {english.map((c) => (
              <span key={c.text} className={cn('transition-colors duration-200', time >= c.start ? 'text-accent' : 'text-foreground/20')}>
                {c.text}
              </span>
            ))}
          </p>
          <p className="max-w-[70ch] pt-2 text-[0.95rem] text-muted-foreground">
            The voice is synthesized and the translation is a fixed example. The spectrogram is a real Fourier transform of
            that signal.
          </p>
        </div>
      )}
    </div>
  );
};

export default SpeechLab;
