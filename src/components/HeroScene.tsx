import { useEffect, useMemo, useRef, type MutableRefObject, type RefObject } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import type { Project } from '@/data/projects';
import { surfaces } from '@/lib/activations';

/**
 * A machine-learning model you can hold: one glass layer per featured project, joined by a core of light.
 * The pins on each layer are its activations. Drag to spin, hover to lift a layer, click to open it,
 * and scroll (`open`, 0..1) to pull the stack apart.
 */

const SIZE = 2.4;
const SHUT = 0.24;
const APART = 0.5;
const VIOLET = new THREE.Color(0.42, 0.22, 1);
const BLUE = new THREE.Color(0.16, 0.36, 1);
const CYAN = new THREE.Color(0.1, 0.78, 1);

export interface SceneProps {
  layers: Project[];
  /** 0 is a closed stack, 1 is fully exploded. */
  open: MutableRefObject<number>;
  hovered: MutableRefObject<number>;
  onHover: (index: number) => void;
  onSelect: (id: string) => void;
  /** Elements that follow the right edge of each layer. */
  labels: MutableRefObject<(HTMLElement | null)[]>;
  surface: RefObject<HTMLElement>;
  active: boolean;
  still: boolean;
}

/** Violet at the bottom, cyan at the top. */
const tint = (height: number) =>
  height < 0.5 ? VIOLET.clone().lerp(BLUE, height * 2) : BLUE.clone().lerp(CYAN, height * 2 - 1);

function frame(size: number, radius: number, width: number, depth: number) {
  const rounded = (path: THREE.Path, half: number, r: number) => {
    path.moveTo(-half + r, -half);
    path.lineTo(half - r, -half).absarc(half - r, -half + r, r, -Math.PI / 2, 0, false);
    path.lineTo(half, half - r).absarc(half - r, half - r, r, 0, Math.PI / 2, false);
    path.lineTo(-half + r, half).absarc(-half + r, half - r, r, Math.PI / 2, Math.PI, false);
    path.lineTo(-half, -half + r).absarc(-half + r, -half + r, r, Math.PI, Math.PI * 1.5, false);
  };
  const shape = new THREE.Shape();
  rounded(shape, size / 2, radius);
  const hole = new THREE.Path();
  rounded(hole, size / 2 - width, radius - width);
  shape.holes.push(hole);
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 6 }).rotateX(-Math.PI / 2).translate(0, -depth / 2, 0);
}

const coreShader = {
  vertexShader: /* glsl */ `
    varying float vY; varying vec3 vN; varying vec3 vV;
    void main() {
      vec4 world = modelMatrix * vec4(position, 1.0);
      vY = world.y; vN = normalize(normalMatrix * normal);
      vec4 view = viewMatrix * world; vV = normalize(-view.xyz);
      gl_Position = projectionMatrix * view;
    }`,
  fragmentShader: /* glsl */ `
    uniform float uTime, uPower; varying float vY; varying vec3 vN; varying vec3 vV;
    void main() {
      float pulse = pow(0.5 + 0.5 * sin(vY * 5.0 - uTime * 4.0), 6.0);
      float rim = pow(max(dot(vN, vV), 0.0), 1.5);
      gl_FragColor = vec4(mix(vec3(0.15, 0.4, 1.0), vec3(0.6, 0.95, 1.0), pulse) * (0.7 + pulse * 2.2) * rim * uPower, 1.0);
    }`,
};

/** A field of light under the stack, moving like speech. */
const floorShader = {
  vertexShader: /* glsl */ `
    uniform float uTime, uScale; varying float vA;
    void main() {
      vec3 p = position; float d = length(p.xz);
      float wave = sin(p.x * 0.9 + uTime * 0.7) * cos(p.z * 0.8 - uTime * 0.5) + 0.5 * sin(d * 1.6 - uTime * 1.8);
      p.y += wave * 0.2;
      vA = smoothstep(9.5, 2.0, d) * (0.35 + 0.65 * smoothstep(-0.4, 1.3, wave));
      vec4 view = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * view;
      gl_PointSize = uScale * (0.7 + wave * 0.35) / -view.z;
    }`,
  fragmentShader: /* glsl */ `
    varying float vA;
    void main() {
      float a = smoothstep(0.5, 0.1, length(gl_PointCoord - 0.5));
      gl_FragColor = vec4(vec3(0.16, 0.34, 1.0) * a * vA, 1.0);
    }`,
};

const Stack = ({ layers, open, hovered, onHover, onSelect, labels, surface, still }: Omit<SceneProps, 'active'>) => {
  const { gl, scene, camera, size, viewport, setDpr, invalidate } = useThree();
  const portrait = size.width < size.height;
  const pins = Math.min(size.width, size.height) < 600 ? 10 : 14;
  const count = layers.length;

  const rig = useRef<THREE.Group>(null);
  const pitch = useRef<THREE.Group>(null);
  const yaw = useRef<THREE.Group>(null);
  const base = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const posts = useRef<THREE.Group>(null);
  const slabs = useRef<(THREE.Group | null)[]>([]);
  const fields = useRef<(THREE.InstancedMesh | null)[]>([]);
  const lift = useRef<number[]>(layers.map(() => 0));
  const touch = useRef({ layer: -1, x: 0, z: 0, strength: 0 });
  const spin = useRef({ angle: 0.62, speed: 0, dragging: false });
  const pointer = useRef({ x: 0, y: 0 });
  const clock = useRef(0);
  const eased = useRef(0);
  const pace = useRef({ frames: 0, time: 0, before: 0, step: 0, done: false, sharp: window.devicePixelRatio || 1 });
  const point = useMemo(() => new THREE.Vector3(), []);

  const kit = useMemo(() => {
    const cell = (SIZE - 0.34) / pins;
    const pinMaterial = new THREE.MeshStandardMaterial({ metalness: 0.35, roughness: 0.35 });
    // Pins glow toward the tip in their own colour. Stock materials only offer one emissive colour per mesh.
    pinMaterial.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vTip;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTip = position.y;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vTip;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor * vTip * vTip * 0.9;');
    };
    const dust = new Float32Array(90 * 90 * 3);
    for (let i = 0; i < 90 * 90; i++) {
      dust[i * 3] = ((i % 90) / 89 - 0.5) * 19;
      dust[i * 3 + 2] = (Math.floor(i / 90) / 89 - 0.5) * 19;
    }
    const floor = new THREE.BufferGeometry();
    floor.setAttribute('position', new THREE.BufferAttribute(dust, 3));
    const time = { value: 0 };
    return {
      cell,
      time,
      slab: new RoundedBoxGeometry(SIZE, 0.07, SIZE, 3, 0.034),
      edge: frame(SIZE + 0.03, 0.05, 0.035, 0.022),
      pin: new THREE.BoxGeometry(cell * 0.62, 1, cell * 0.62).translate(0, 0.5, 0),
      plinth: new RoundedBoxGeometry(SIZE + 0.7, 0.2, SIZE + 0.7, 3, 0.06),
      plinthEdge: frame(SIZE + 0.74, 0.08, 0.03, 0.02),
      post: new THREE.CylinderGeometry(0.022, 0.022, 1, 10).translate(0, 0.5, 0),
      beam: new THREE.CylinderGeometry(0.075, 0.075, 1, 20, 1, true).translate(0, 0.5, 0),
      floor,
      glass: layers.map(
        (_, i) =>
          new THREE.MeshStandardMaterial({
            color: tint(1 - i / (count - 1)).multiplyScalar(0.16),
            metalness: 0.3,
            // Sharper than this and a highlight can shrink to one blinding pixel that blooms into a square.
            roughness: 0.3,
            transparent: true,
            opacity: 0.72,
          })
      ),
      glow: layers.map((_, i) => new THREE.MeshBasicMaterial({ color: tint(1 - i / (count - 1)) })),
      metal: new THREE.MeshStandardMaterial({ color: 0x8b97bd, metalness: 1, roughness: 0.42 }),
      dark: new THREE.MeshStandardMaterial({ color: 0x0b0f22, metalness: 0.6, roughness: 0.55 }),
      pinMaterial,
      light: new THREE.ShaderMaterial({ ...coreShader, uniforms: { uTime: time, uPower: { value: 1 } } }),
      wave: new THREE.ShaderMaterial({
        ...floorShader,
        uniforms: { uTime: time, uScale: { value: 1 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
      hit: new THREE.BoxGeometry(SIZE, 0.2, SIZE),
    };
  }, [layers, count, pins]);

  useEffect(
    () => () =>
      Object.values(kit)
        .flat()
        .forEach((part) => typeof part === 'object' && 'dispose' in part && part.dispose()),
    [kit]
  );

  // Reflections come from a small procedural room, so there is no HDR file to download.
  useEffect(() => {
    const generator = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const map = generator.fromScene(room, 0.04).texture;
    scene.environment = map;
    scene.environmentIntensity = 0.28;
    scene.background = new THREE.Color('hsl(230, 48%, 6%)');
    return () => {
      map.dispose();
      room.dispose();
      generator.dispose();
    };
  }, [gl, scene]);

  const composer = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 2 });
    const chain = new EffectComposer(gl, target);
    const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.65, 0.72);
    chain.addPass(new RenderPass(scene, camera));
    chain.addPass(bloom);
    chain.addPass(new OutputPass());
    return { chain, bloom };
  }, [gl, scene, camera]);

  useEffect(() => () => composer.chain.dispose(), [composer]);

  // From the store, not gl.getPixelRatio(), which still holds the old value during the render that changes it.
  const ratio = viewport.dpr;
  useEffect(() => {
    composer.chain.setPixelRatio(ratio);
    composer.chain.setSize(size.width, size.height);
    // Glow is soft anyway, so it is computed at half size.
    composer.bloom.setSize((size.width * ratio) / 2, (size.height * ratio) / 2);
    kit.wave.uniforms.uScale.value = 0.034 * size.height * ratio;
  }, [composer, kit, size, ratio]);

  useEffect(() => {
    const area = surface.current;
    if (!area) return;
    let last = 0;
    const down = (e: PointerEvent) => {
      spin.current.dragging = true;
      last = e.clientX;
    };
    const move = (e: PointerEvent) => {
      if (spin.current.dragging) {
        const step = (e.clientX - last) * 0.008;
        last = e.clientX;
        spin.current.angle += step;
        spin.current.speed = step * 60;
      }
      if (e.pointerType === 'mouse' && !still)
        pointer.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 };
      if (still) invalidate();
    };
    const up = () => (spin.current.dragging = false);
    area.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      area.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [surface, still, invalidate]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const ease = still ? 1 : 1 - Math.exp(-delta * 7);
    clock.current += delta;
    const now = still ? 6 : clock.current;
    kit.time.value = now;
    eased.current += (open.current - eased.current) * ease;
    const apart = eased.current;
    const gap = SHUT + (APART - SHUT) * apart;
    const height = gap * (count - 1);

    if (!rig.current || !pitch.current || !yaw.current) return;
    const mix = THREE.MathUtils.lerp;
    const half = (6.88 * size.width) / size.height / 2; // visible half-width, in world units
    if (portrait) {
      rig.current.position.set(0, mix(1.62, 1.32, apart), 0);
      const fit = Math.min(1, half / 2.2);
      rig.current.scale.setScalar(mix(0.44 + fit * 0.3, 0.42 + fit * 0.18, apart));
    } else {
      // Leaves 290px on the right for the callouts.
      const beside = Math.min(2.3, half - ((size.width < 1024 ? 20 : 290) / size.height) * 6.88 - 1.57);
      rig.current.position.set(mix(half * 0.5, beside, apart), mix(0.62, -0.05, apart), 0);
      rig.current.scale.setScalar(mix(Math.min(1.06, half * 0.2), 0.86, apart));
    }

    const s = spin.current;
    if (!s.dragging && !still) {
      s.angle += s.speed * delta + delta * 0.1;
      s.speed *= Math.exp(-delta * 2.5);
    }
    yaw.current.rotation.y = s.angle + apart * 0.9;
    pitch.current.rotation.x += (0.5 - apart * 0.12 + pointer.current.y * 0.1 - pitch.current.rotation.x) * ease * 0.6;
    pitch.current.rotation.z += (-pointer.current.x * 0.05 - pitch.current.rotation.z) * ease * 0.6;

    touch.current.strength += ((touch.current.layer === hovered.current && hovered.current >= 0 ? 1 : 0) - touch.current.strength) * ease;

    // Layers above a lifted one make room for it.
    let raised = 0;
    for (let i = count - 1; i >= 0; i--) {
      const slab = slabs.current[i];
      const field = fields.current[i];
      if (!slab || !field) continue;
      const on = hovered.current === i;
      lift.current[i] += ((on ? 1 : 0) - lift.current[i]) * ease;
      const up = lift.current[i];
      // Assembly: each layer drops in after the one below it.
      const arrive = still ? 1 : THREE.MathUtils.clamp((clock.current - 0.35 - (count - 1 - i) * 0.09) / 0.9, 0, 1);
      const settle = 1 - (1 - arrive) ** 4;
      raised += up * 0.1;
      slab.position.y = (count - 1 - i) * gap - height / 2 + raised + (1 - settle) * 4.5;
      slab.rotation.y = (1 - settle) * 1.4;
      slab.visible = arrive > 0;
      raised += up * 0.16;
      kit.glass[i].opacity = 0.72 + up * 0.2;
      kit.glow[i].color.copy(tint(1 - i / (count - 1))).multiplyScalar(0.85 + up * 1.3);

      const read = surfaces[layers[i].id];
      const matrix = field.instanceMatrix.array as Float32Array;
      const color = field.instanceColor!.array as Float32Array;
      const room = Math.min(0.42, gap - 0.1 + up * 0.14 + (i === 0 ? 0.2 : 0));
      const hue = tint(1 - i / (count - 1));
      const pressed = touch.current.layer === i ? touch.current.strength : 0;
      for (let n = 0; n < pins * pins; n++) {
        const u = (n % pins) / (pins - 1);
        const v = Math.floor(n / pins) / (pins - 1);
        let level = THREE.MathUtils.clamp(read(u, v, now + i), 0, 1);
        if (pressed > 0.01) {
          const dx = (u - 0.5) * (SIZE - 0.34) - touch.current.x;
          const dz = (v - 0.5) * (SIZE - 0.34) - touch.current.z;
          level = Math.min(1, level + Math.exp(-(dx * dx + dz * dz) * 9) * pressed);
        }
        matrix[n * 16 + 5] = 0.012 + level * room;
        const shine = 0.1 + level * 1.15;
        const white = level * level * 0.45;
        color[n * 3] = hue.r * shine + white;
        color[n * 3 + 1] = hue.g * shine + white;
        color[n * 3 + 2] = hue.b * shine + white * 0.6;
      }
      field.instanceMatrix.needsUpdate = true;
      field.instanceColor!.needsUpdate = true;
    }

    if (base.current) base.current.position.y = -height / 2 - 0.3;
    if (core.current) {
      core.current.position.y = -height / 2 - 0.2;
      core.current.scale.y = height + 0.5 + raised;
      kit.light.uniforms.uPower.value = still ? 1 : THREE.MathUtils.clamp((clock.current - 1.4) / 0.8, 0, 1);
    }
    posts.current?.children.forEach((post) => {
      post.position.y = -height / 2 - 0.2;
      post.scale.y = height + 0.32 + raised;
    });

    labels.current.forEach((label, i) => {
      const slab = slabs.current[i];
      if (!label || !slab || !pitch.current || !rig.current) return;
      pitch.current.localToWorld(point.set(0, slab.position.y, 0));
      point.x += SIZE * 0.76 * rig.current.scale.x;
      point.project(camera);
      label.style.transform = `translate3d(${((point.x + 1) / 2) * size.width}px, ${((1 - point.y) / 2) * size.height}px, 0) translateY(-50%)`;
    });

    // Too slow? Drop sharpness, then glow. If a step does not help, the display itself is capped
    // (Low Power Mode runs at 30 Hz), so undo it and stop trying.
    const p = pace.current;
    if (!still && clock.current > 2.5 && !p.done) {
      p.frames++;
      p.time += rawDelta;
      if (p.frames === 60) {
        const average = p.time / 60;
        p.frames = p.time = 0;
        if (p.step > 0 && average > p.before * 0.88) {
          p.step--;
          p.done = true;
        } else if (average > 0.022 && p.step < 3) {
          p.before = average;
          p.step++;
        } else p.done = true;
        setDpr(Math.min(p.sharp, [1.5, 1.2, 1, 1][p.step]));
        composer.bloom.enabled = p.step < 3;
      }
    }
    composer.chain.render(delta);
  }, 1);

  const setup = (mesh: THREE.InstancedMesh | null, i: number) => {
    fields.current[i] = mesh;
    if (!mesh || mesh.instanceColor) return;
    const place = new THREE.Matrix4();
    for (let n = 0; n < pins * pins; n++) {
      const x = ((n % pins) / (pins - 1) - 0.5) * (SIZE - 0.34);
      const z = (Math.floor(n / pins) / (pins - 1) - 0.5) * (SIZE - 0.34);
      mesh.setMatrixAt(n, place.makeTranslation(x, 0.035, z));
    }
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(pins * pins * 3), 3);
    mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    // Pins move every frame. The slab below them takes the pointer instead.
    mesh.raycast = () => undefined;
    mesh.frustumCulled = false;
  };

  const over = (e: ThreeEvent<PointerEvent>, i: number) => {
    e.stopPropagation();
    const local = yaw.current!.worldToLocal(e.point.clone());
    touch.current = { ...touch.current, layer: i, x: local.x, z: local.z };
    if (hovered.current !== i && !spin.current.dragging) onHover(i);
    if (still) invalidate();
  };

  return (
    <>
      <directionalLight position={[4, 8, 5]} intensity={2.2} color="#dfe8ff" />
      <pointLight position={[-5, 1, 3]} intensity={38} color="#5a38ff" />
      <pointLight position={[6, 3, -4]} intensity={60} color="#2fd4ff" />
      <group ref={rig}>
        <group ref={pitch} rotation={[0.5, 0, 0]}>
          <group ref={yaw}>
            {layers.map((layer, i) => (
              <group key={layer.id} ref={(g) => (slabs.current[i] = g)}>
                <mesh geometry={kit.slab} material={kit.glass[i]} raycast={() => undefined} />
                <mesh geometry={kit.edge} material={kit.glow[i]} raycast={() => undefined} />
                <instancedMesh
                  key={pins}
                  ref={(mesh) => setup(mesh, i)}
                  args={[kit.pin, kit.pinMaterial, pins * pins]}
                />
                <mesh
                  geometry={kit.hit}
                  visible={false}
                  onPointerMove={(e) => over(e, i)}
                  onPointerOut={() => hovered.current === i && onHover(-1)}
                  onClick={(e) => {
                    e.stopPropagation();
                    // A drag that ends on a layer is a spin, not a click.
                    if (e.delta < 6) onSelect(layer.id);
                  }}
                />
              </group>
            ))}
            <group ref={base}>
              <mesh geometry={kit.plinth} material={kit.dark} raycast={() => undefined} />
              <mesh geometry={kit.plinthEdge} material={kit.glow[count - 1]} raycast={() => undefined} />
            </group>
            <group ref={posts}>
              {[-1, 1].flatMap((x) =>
                [-1, 1].map((z) => (
                  <mesh
                    key={`${x}${z}`}
                    geometry={kit.post}
                    material={kit.metal}
                    position={[x * (SIZE / 2 - 0.07), 0, z * (SIZE / 2 - 0.07)]}
                    raycast={() => undefined}
                  />
                ))
              )}
            </group>
            <mesh ref={core} geometry={kit.beam} material={kit.light} raycast={() => undefined} />
          </group>
          <points geometry={kit.floor} material={kit.wave} position={[0, -2.1, 0]} raycast={() => undefined} frustumCulled={false} />
        </group>
      </group>
    </>
  );
};

const HeroScene = ({ active, ...stack }: SceneProps) => (
  <Canvas
    dpr={[1, 1.5]}
    camera={{ position: [0, 0, 12], fov: 32 }}
    frameloop={stack.still ? 'demand' : active ? 'always' : 'never'}
    // Neutral keeps the blues saturated. The default curve bleaches bright colours.
    gl={{ antialias: false, powerPreference: 'high-performance', toneMapping: THREE.NeutralToneMapping }}
    style={{ touchAction: 'pan-y' }}
  >
    <Stack {...stack} />
  </Canvas>
);

export default HeroScene;
