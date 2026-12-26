import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * A field of points standing on a time/frequency plane, moving like a live spectrogram.
 * `morph` (0..1) curls the plane into a sphere: signal on one side, representation on the other.
 */

const shared = /* glsl */ `
  uniform float uTime, uMorph, uIntro;
  uniform vec3 uPointer;
  uniform vec3 uCenter;
  varying float vLevel;
  varying float vFade;

  float speech(vec2 p) {
    float x = p.x * 9.0 + uTime * 0.6;
    float syllable = pow(0.5 + 0.5 * sin(x * 2.1 + sin(x * 0.7) * 1.6), 1.4)
      * (0.68 + 0.32 * sin(x * 0.53 + 1.3)) + 0.05;
    float e = 0.0;
    for (int i = 0; i < 5; i++) {
      float n = float(i);
      float band = 0.1 + n * 0.19 + 0.055 * sin(x * (0.55 + 0.17 * n) + n * 2.1);
      float d = (p.y - band) / (0.034 + 0.01 * n);
      e += exp(-d * d) * (1.0 - 0.15 * n);
    }
    // Quiet at both ends, so the sphere closes without a seam.
    float ends = smoothstep(0.0, 0.09, p.x) * smoothstep(1.0, 0.91, p.x);
    return e * syllable * ends;
  }

  vec3 place(vec2 p) {
    float level = speech(p);
    vec3 flat_ = vec3((p.x - 0.5) * 15.0, 0.0, (0.5 - p.y) * 6.4);
    vec2 away = flat_.xz - uPointer.xy;
    float push = exp(-dot(away, away) * 1.1) * uPointer.z * (1.0 - uMorph);
    flat_.y = (level * 2.1 + push * (0.35 + level * 0.8)) * uIntro;

    float a = p.x * 6.28318 + uTime * 0.12;
    float b = p.y * 3.14159;
    float r = 1.75 + level * 0.5;
    vec3 ball = vec3(sin(b) * cos(a), cos(b), sin(b) * sin(a)) * r + uCenter;

    // Points leave the plane in a wave rather than all at once.
    float t = smoothstep(0.0, 1.0, clamp(uMorph * 1.6 - abs(p.x - 0.5) * 1.2, 0.0, 1.0));
    vLevel = clamp(level + push * 0.35, 0.0, 1.0);
    float edge = smoothstep(0.0, 0.12, p.x) * smoothstep(1.0, 0.88, p.x);
    float facing = smoothstep(-1.6, 1.6, ball.z - uCenter.z);
    vFade = mix(edge, 0.18 + 0.82 * facing, t);
    return mix(flat_, ball, t);
  }
`;

const pointVertex = /* glsl */ `
  uniform float uSize;
  ${shared}
  void main() {
    vec4 view = modelViewMatrix * vec4(place(uv), 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = uSize * (0.55 + vLevel * 1.9) / -view.z;
  }
`;

const lineVertex = /* glsl */ `
  ${shared}
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(place(uv), 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform float uOpacity;
  uniform bool uRound;
  varying float vLevel;
  varying float vFade;
  void main() {
    float shape = 1.0;
    if (uRound) {
      shape = smoothstep(0.5, 0.15, length(gl_PointCoord - 0.5));
      if (shape <= 0.0) discard;
    }
    vec3 quiet = vec3(0.25, 0.18, 0.72);
    vec3 mid = vec3(0.24, 0.42, 1.0);
    vec3 loud = vec3(0.3, 0.86, 0.98);
    vec3 peak = vec3(0.94, 0.99, 1.0);
    vec3 color = mix(quiet, mid, smoothstep(0.0, 0.25, vLevel));
    color = mix(color, loud, smoothstep(0.2, 0.6, vLevel));
    color = mix(color, peak, smoothstep(0.6, 1.0, vLevel));
    gl_FragColor = vec4(color, shape * vFade * uOpacity * (0.42 + vLevel * 1.3));
  }
`;

interface SceneProps {
  morph: MutableRefObject<number>;
  active: boolean;
  still: boolean;
}

const Field = ({ morph, still }: Omit<SceneProps, 'active'>) => {
  const { camera, size, gl } = useThree();
  const small = size.width < 768;
  const pointer = useRef({ x: 0, y: 0, on: 0 });
  const started = useRef<number>();

  const { geometry, lines, points, wires, uniforms } = useMemo(() => {
    const columns = small ? 130 : 230;
    const rows = small ? 36 : 54;
    const uv = new Float32Array(columns * rows * 2);
    const index: number[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < columns; c++) {
        const i = r * columns + c;
        uv[i * 2] = c / (columns - 1);
        uv[i * 2 + 1] = r / (rows - 1);
        if (c < columns - 1) index.push(i, i + 1);
        if (r < rows - 1 && c % 6 === 0) index.push(i, i + columns);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(columns * rows * 3), 3));
    const lines = geometry.clone();
    lines.setIndex(index);

    const uniforms = {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uIntro: { value: still ? 1 : 0 },
      uPointer: { value: new THREE.Vector3() },
      uCenter: { value: new THREE.Vector3() },
      uSize: { value: 1 },
    };
    const material = (vertexShader: string, uOpacity: number, uRound: boolean) =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader: fragment,
        uniforms: { ...uniforms, uOpacity: { value: uOpacity }, uRound: { value: uRound } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
    return { geometry, lines, uniforms, points: material(pointVertex, 0.95, true), wires: material(lineVertex, 0.3, false) };
  }, [small, still]);

  useEffect(
    () => () => [geometry, lines, points, wires].forEach((resource) => resource.dispose()),
    [geometry, lines, points, wires]
  );

  useEffect(() => {
    uniforms.uSize.value = (small ? 26 : 30) * gl.getPixelRatio() * (size.height / 900);
    // Beside the statement on wide screens, above it on narrow ones.
    if (small) uniforms.uCenter.value.set(0, 1.0, -4.2);
    else uniforms.uCenter.value.set(Math.min(2.7, (size.width / size.height) * 1.55), -0.35, 0);
  }, [uniforms, small, size, gl]);

  useEffect(() => {
    if (still) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.current = { x: (e.clientX / size.width) * 2 - 1, y: 1 - (e.clientY / size.height) * 2, on: 1 };
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [size, still]);

  const ray = useMemo(() => ({ caster: new THREE.Raycaster(), floor: new THREE.Plane(new THREE.Vector3(0, 1, 0)), hit: new THREE.Vector3(), ndc: new THREE.Vector2() }), []);

  useFrame(({ clock }, delta) => {
    const ease = 1 - Math.exp(-Math.min(delta, 0.1) * 5);
    const now = clock.elapsedTime;
    started.current ??= now;
    if (!still) {
      uniforms.uTime.value = now;
      const intro = Math.min(1, Math.max(0, (now - started.current - 0.3) / 1.8));
      uniforms.uIntro.value = 1 - (1 - intro) ** 3;
    } else {
      uniforms.uTime.value = 4;
    }
    uniforms.uMorph.value += (morph.current - uniforms.uMorph.value) * (still ? 1 : ease);

    const p = pointer.current;
    camera.position.x += (p.x * 0.55 - camera.position.x) * ease * 0.5;
    camera.position.y += (3.1 + p.y * 0.25 - camera.position.y) * ease * 0.5;
    camera.lookAt(0, small ? -0.35 : -0.6, 0);

    if (p.on) {
      ray.caster.setFromCamera(ray.ndc.set(p.x, p.y), camera);
      const hit = ray.caster.ray.intersectPlane(ray.floor, ray.hit);
      const target = uniforms.uPointer.value;
      if (hit) {
        target.x += (hit.x - target.x) * ease;
        target.y += (hit.z - target.y) * ease;
      }
      target.z += ((hit ? 1 : 0) - target.z) * ease;
    }
  });

  return (
    <>
      <lineSegments geometry={lines} material={wires} frustumCulled={false} />
      <points geometry={geometry} material={points} frustumCulled={false} />
    </>
  );
};

const HeroScene = ({ active, ...field }: SceneProps) => (
  <Canvas
    dpr={[1, 1.5]}
    camera={{ position: [0, 3.1, 7.4], fov: 42 }}
    frameloop={field.still ? 'demand' : active ? 'always' : 'never'}
    gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
    style={{ pointerEvents: 'none' }}
  >
    <Field {...field} />
  </Canvas>
);

export default HeroScene;
