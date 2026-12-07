import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";

const PARTICLE_VERTEX_SHADER = `
  uniform float uTime;
  uniform float uForce;
  uniform float uBurst;
  uniform float uSize;
  uniform vec2 uPointer;
  varying float vGlow;
  void main() {
    vec3 point = position;
    vec2 delta = point.xy - uPointer;
    float distanceToPointer = max(length(delta), 0.02);
    vec2 direction = delta / distanceToPointer;
    float influence = exp(-distanceToPointer * 0.72);
    point.xy += direction * influence * uForce * 0.42;
    point.xy += direction * influence * uBurst * 1.15;
    point.z += sin(point.x * 0.72 + uTime * 0.36) * 0.16;
    point.z += cos(point.y * 0.82 - uTime * 0.31) * 0.12;
    vec4 viewPosition = modelViewMatrix * vec4(point, 1.0);
    gl_Position = projectionMatrix * viewPosition;
    gl_PointSize = uSize * (0.65 + influence * 0.8) * (18.0 / max(1.0, -viewPosition.z));
    vGlow = 0.36 + influence * 0.64;
  }
`;

const PARTICLE_FRAGMENT_SHADER = `
  uniform vec3 uColor;
  varying float vGlow;
  void main() {
    vec2 point = gl_PointCoord - 0.5;
    float radius = length(point);
    float halo = exp(-radius * 12.0);
    float core = 1.0 - smoothstep(0.02, 0.24, radius);
    float alpha = (halo * 0.58 + core * 0.9) * vGlow;
    gl_FragColor = vec4(uColor * (0.72 + halo * 1.25), alpha);
  }
`;

function makeParticlePositions(count) {
  const positions = new Float32Array(count * 3);
  let seed = count * 193 + 41;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let index = 0; index < count; index += 1) {
    const radius = Math.sqrt(next()) * 5.2;
    const angle = next() * Math.PI * 2;
    positions[index * 3] = Math.cos(angle) * radius;
    positions[index * 3 + 1] = Math.sin(angle) * radius * 0.62;
    positions[index * 3 + 2] = (next() - 0.5) * 1.8;
  }
  return positions;
}

function LightField({ count, color, mode, playing, pointer, burstVersion, reducedMotion, burstRef, trail, isVisible }) {
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uForce: { value: 0.32 },
    uBurst: { value: 0 },
    uSize: { value: 4.8 },
    uPointer: { value: new THREE.Vector2() },
    uColor: { value: new THREE.Color(color) },
  }), [color]);
  const geometry = useMemo(() => {
    const nextGeometry = new THREE.BufferGeometry();
    nextGeometry.setAttribute("position", new THREE.BufferAttribute(makeParticlePositions(count), 3));
    return nextGeometry;
  }, [count]);

  useEffect(() => {
    if (burstVersion > 0) burstRef.current = true;
  }, [burstRef, burstVersion]);

  // These uniforms are mutable Three.js GPU state, not React state.
  /* eslint-disable react-hooks/immutability */
  useFrame((_, delta) => {
    if (playing && !reducedMotion) uniforms.uTime.value += delta;
    uniforms.uPointer.value.set(pointer.x * 5.4, pointer.y * 3.2);
    uniforms.uForce.value = mode === "attract" ? -0.32 : 0.32;
    uniforms.uBurst.value = Math.max(0, uniforms.uBurst.value - delta * 1.8);
    if (burstRef.current) {
      uniforms.uBurst.value = 1;
      burstRef.current = false;
    }
  });
  /* eslint-enable react-hooks/immutability */

  return (
    <>
      <points geometry={geometry}>
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={PARTICLE_VERTEX_SHADER}
          fragmentShader={PARTICLE_FRAGMENT_SHADER}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      {trail.length > 1 && <Line points={trail} color={color} lineWidth={1.2} transparent opacity={0.78} />}
      <ambientLight intensity={0.18} />
      {isVisible && <pointLight position={[0, 0, 4]} color={color} intensity={3} distance={14} />}
    </>
  );
}

export default function SecretStudioLight({ reducedMotion, isVisible }) {
  const [color, setColor] = useState("#61f2dc");
  const [density, setDensity] = useState(() =>
    window.matchMedia("(max-width: 700px)").matches ? 1200 : 2600,
  );
  const [mode, setMode] = useState("attract");
  const [playing, setPlaying] = useState(true);
  const [trail, setTrail] = useState([]);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [burstVersion, setBurstVersion] = useState(0);
  const burstRef = useRef(false);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia("(max-width: 700px)").matches);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 700px)");
    const update = () => setIsMobile(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const addTrailPoint = (point) => {
    setTrail((current) => [...current.slice(-47), point]);
  };
  const activeDensity = Math.min(density, isMobile ? 2400 : 5200);

  return (
    <div className="ss-exp-layout ss-exp-light">
      <div className="ss-exp-scene">
        <Canvas
          camera={{ position: [0, 0, 10], fov: 48 }}
          dpr={isMobile ? [1, 1.15] : [1, 1.5]}
          frameloop={!isVisible ? "never" : reducedMotion ? "demand" : "always"}
          gl={{ alpha: true, antialias: !isMobile, powerPreference: "low-power" }}
          fallback={<div className="ss-exp-webgl-fallback"><p>WebGL is unavailable. The light controls remain accessible.</p></div>}
        >
          <LightField
            count={activeDensity}
            color={color}
            mode={mode}
            playing={playing}
            pointer={pointer}
            burstVersion={burstVersion}
            reducedMotion={reducedMotion}
            burstRef={burstRef}
            trail={trail}
            isVisible={isVisible}
          />
        </Canvas>
        <button
          type="button"
          className="ss-exp-light-capture"
          aria-label="Create a particle burst and draw a light trail by dragging"
          onPointerDown={(event) => {
            if (event.button === 0) {
              burstRef.current = true;
              setBurstVersion((current) => current + 1);
            }
          }}
          onPointerMove={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            setPointer({
              x: ((event.clientX - rect.left) / rect.width - 0.5) * 2,
              y: (0.5 - (event.clientY - rect.top) / rect.height) * 2,
            });
            if ((event.buttons & 1) === 1) {
              addTrailPoint(new THREE.Vector3(
                ((event.clientX - rect.left) / rect.width - 0.5) * 10,
                (0.5 - (event.clientY - rect.top) / rect.height) * 6,
                0,
              ));
            }
          }}
        />
        <div className="ss-exp-light-hint">MOVE TO BEND LIGHT <span>·</span> CLICK TO RELEASE A PULSE <span>·</span> DRAG TO DRAW</div>
      </div>

      <aside className="ss-exp-controls" aria-label="Light playground controls">
        <div className="ss-exp-control-kicker">INTERACTIVE FIELD / 02</div>
        <h2>Light, in motion.</h2>
        <p>Move through the particle field. Change its pull, color, and density.</p>
        <div className="ss-exp-control-row">
          <button type="button" className="ss-exp-control-button" aria-pressed={mode === "attract"} onClick={() => setMode("attract")}>ATTRACT</button>
          <button type="button" className="ss-exp-control-button" aria-pressed={mode === "repel"} onClick={() => setMode("repel")}>REPEL</button>
        </div>
        <label className="ss-exp-color-control">
          <span>FIELD COLOUR</span>
          <input type="color" value={color} onChange={(event) => setColor(event.target.value)} />
        </label>
        <label className="ss-exp-range">
          <span>PARTICLE DENSITY <output>{density.toLocaleString()}</output></span>
          <input
            type="range"
            min="600"
            max={isMobile ? 2400 : 5200}
            step="100"
            value={activeDensity}
            onChange={(event) => setDensity(Number(event.target.value))}
          />
        </label>
        <div className="ss-exp-control-row ss-exp-playback">
          <button type="button" className="ss-exp-control-button" aria-pressed={playing} onClick={() => setPlaying((current) => !current)}>
            {playing ? "PAUSE FIELD" : "PLAY FIELD"}
          </button>
          <button type="button" className="ss-exp-control-button" onClick={() => setTrail([])}>CLEAR TRAIL</button>
        </div>
        <p className="ss-exp-control-note" aria-live="polite">
          {reducedMotion ? "Reduced motion is enabled; particle movement is paused." : "A custom GPU shader keeps the field responsive at every density."}
        </p>
      </aside>
    </div>
  );
}
