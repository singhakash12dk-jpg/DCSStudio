import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Edges, OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import emailjs from "@emailjs/browser";
import "./funzone.css";
import "./secretStudioRetro.css";

const EMAILJS_SERVICE_ID = "service_7motm9c";
const EMAILJS_TEMPLATE_ID = "template_0g33n48";
const EMAILJS_PUBLIC_KEY = "WpEh7-Ww_0nLe8ZPQ";
const ENQUIRY_RECIPIENT = "dreamcatcherstudios19@gmail.com";
const BUDDHA_MODEL_URL = `${import.meta.env.BASE_URL}model/Buddha-optimized.glb`;

const VISUALS = [
  { id: "liquid-flow", title: "Liquid Flow", category: "Abstract", hue: 176 },
  { id: "geometry-bloom", title: "Geometry Bloom", category: "Abstract", hue: 340 },
  { id: "grid-reveal", title: "Grid Reveal", category: "Architecture", hue: 67 },
  { id: "water-caustics", title: "Water Caustics", category: "Nature", hue: 170 },
  { id: "ember-fire", title: "Ember Fire", category: "Nature", hue: 8 },
  { id: "neon-sweep", title: "Neon Sweep", category: "Light & Motion", hue: 225 },
  { id: "mandala-bloom", title: "Mandala Bloom", category: "Indian Art & Culture", hue: 47 },
  { id: "cosmic-drift", title: "Cosmic Drift", category: "Immersive Worlds", hue: 252 },
  { id: "golden-dreams", title: "Golden Dreams", category: "Projection Themes", hue: 50 },
  { id: "cosmic-universe", title: "Cosmic Universe", category: "Projection Themes", hue: 225 },
  { id: "liquid-metal", title: "Liquid Metal", category: "Projection Themes", hue: 187 },
  { id: "digital-glitch", title: "Digital Glitch", category: "Projection Themes", hue: 342 },
  { id: "nature-awakening", title: "Nature Awakening", category: "Projection Themes", hue: 90 },
  { id: "geometric-explosion", title: "Geometric Explosion", category: "Projection Themes", hue: 176 },
];

const FACADE_LAYERS = [
  { id: "windows", name: "Windows" },
  { id: "pillars", name: "Pillars" },
  { id: "ledges", name: "Ledges" },
  { id: "pediment", name: "Pediment" },
  { id: "wall", name: "Wall" },
];

const BUDDHA_SEGMENTATION = {
  pedestalTop: 0.26,
  reliefBottom: 0.09,
  reliefTop: 0.24,
  reliefFrontZ: 0.205,
  reliefCenters: [-0.4, -0.27, -0.13, 0.13, 0.27, 0.4],
  reliefHalfWidth: 0.065,
  haloBottom: 0.62,
  haloCenterY: 0.825,
  haloRadiusX: 0.4,
  haloRadiusY: 0.36,
  haloBackZ: -0.1,
  haloInnerRadius: 0.35,
};
const BUDDHA_LAYERS = [
  { id: "buddha-halo", name: "Halo", color: "#d9f36a" },
  { id: "buddha-figure", name: "Buddha figure", color: "#ff7087" },
  { id: "buddha-reliefs", name: "Pedestal reliefs", color: "#70dfff" },
  { id: "buddha-pedestal", name: "Pedestal", color: "#61f2dc" },
];

const BUILDINGS = [
  {
    id: "facade",
    name: "Palace",
    description: "A monumental palace facade with distinct architectural projection surfaces.",
    technique: "Planar world-space projection follows the facade while keeping the window, column and cornice masks distinct.",
    kind: "facade",
    view: [0, 3.2, 11],
    layers: FACADE_LAYERS,
  },
  {
    id: "heritage-building",
    name: "Heritage Building",
    description: "A heritage frontage ready for a layered projection treatment.",
    technique: "Independently addressable windows, pillars, ledges, pediment, and wall surfaces.",
    kind: "facade",
    view: [0, 3.2, 11],
    layers: FACADE_LAYERS,
  },
  {
    id: "projection-wall",
    name: "Modern Skyscraper",
    description: "A wide architectural canvas divided into three projection surfaces.",
    technique: "Planar projection keeps the image continuous across the three facade panels.",
    kind: "wall",
    view: [0, 2.4, 10.5],
    layers: [
      { id: "frame", name: "Frame" },
      { id: "left-panel", name: "Left panel" },
      { id: "centre-panel", name: "Centre panel" },
      { id: "right-panel", name: "Right panel" },
    ],
  },
  {
    id: "immersive-wall",
    name: "Abstract Architecture",
    description: "A sculptural semi-cylindrical canvas made from four curved panels.",
    technique: "Cylindrical world-space mapping wraps one continuous image around the structure.",
    kind: "cylinder",
    view: [0, 2.8, 10.5],
    layers: [
      { id: "panel-1", name: "Panel 1" },
      { id: "panel-2", name: "Panel 2" },
      { id: "panel-3", name: "Panel 3" },
      { id: "panel-4", name: "Panel 4" },
    ],
  },
  {
    id: "cube",
    name: "Cube Installation",
    description: "A walk-around cube with individually addressable faces.",
    technique: "Per-face UV mapping keeps each face independently addressable while retaining one visual source.",
    kind: "cube",
    view: [7.2, 5.2, 8.5],
    layers: [
      { id: "left-face", name: "Left face" },
      { id: "right-face", name: "Right face" },
      { id: "top-face", name: "Top face" },
      { id: "back-faces", name: "Back faces" },
    ],
  },
  {
    id: "buddha",
    name: "Buddha Sculpture",
    description: "A detailed sculpture ready for projection.",
    technique: "The halo, Buddha figure, pedestal reliefs, and pedestal are independently addressable.",
    kind: "buddha",
    view: [0, 2.8, 8.5],
    target: [0, 1.45, 0],
    layers: BUDDHA_LAYERS,
  },
];

const FACADE_COLUMN_X = [-3.06, -1.02, 1.02, 3.06];
const FACADE_WINDOW_X = [-2.04, 0, 2.04];
const FACADE_WINDOW_Y = [1.25, 2.85];

const CATEGORY_NAMES = ["All", ...new Set(VISUALS.map((visual) => visual.category))];
const VISUAL_INDEX = Object.fromEntries(VISUALS.map((visual, index) => [visual.id, index]));
const ModelViewContext = createContext(false);

const VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vLocalPosition;
  varying vec3 vWorldPosition;
  varying vec3 vWorldNormal;
  void main() {
    vUv = uv;
    vLocalPosition = position;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uBrightness;
  uniform float uIntensity;
  uniform float uSpeed;
  uniform float uScale;
  uniform vec3 uTint;
  uniform int uVisual;
  uniform int uMapping;
  uniform int uProjectionType;
  varying vec2 vUv;
  varying vec3 vLocalPosition;
  varying vec3 vWorldPosition;
  varying vec3 vWorldNormal;

  float hash21(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise21(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  vec3 palette(float t, vec3 a, vec3 b, vec3 c, vec3 d) {
    return a + b * cos(6.28318 * (c * t + d));
  }

  void main() {
    if (uVisual < 0) {
      gl_FragColor = vec4(vec3(0.018, 0.035, 0.055), 1.0);
      return;
    }

    vec2 uv = vUv;
    if (uProjectionType == 3) {
      uv = vec2(vLocalPosition.x * 0.75 + 0.5, vLocalPosition.y * 0.5 + 0.5);
    } else if (uMapping == 1 && uProjectionType != 2) {
      if (uProjectionType == 1) {
        float angle = atan(vWorldPosition.x, vWorldPosition.z);
        uv = vec2(angle / 3.14159265 + 0.5, vWorldPosition.y * 0.22 + 0.5);
      } else {
        uv = vWorldPosition.xy * vec2(0.12, 0.2) + 0.5;
      }
    }

    uv = (uv - 0.5) * max(uScale, 0.05) + 0.5;
    vec2 p = (uv - 0.5) * vec2(1.7, 1.0);
    float time = uTime * uSpeed;
    vec3 col = vec3(0.0);

    if (uVisual == 0) {
      float flow = sin(p.x * 8.0 + sin(p.y * 5.0 + time) * 2.0 - time * 1.4);
      float line = smoothstep(0.88, 1.0, 0.5 + 0.5 * flow);
      col = palette(p.x * 0.22 + p.y * 0.3 + time * 0.035,
        vec3(0.025, 0.13, 0.19), vec3(0.2, 0.52, 0.56),
        vec3(1.0), vec3(0.1, 0.35, 0.62)) * (0.25 + line * 0.85);
    } else if (uVisual == 1) {
      float radius = length(p);
      float bloom = exp(-radius * 1.7) * (0.5 + 0.5 * sin(radius * 15.0 - time));
      float spokes = pow(abs(cos(atan(p.y, p.x) * 6.0 + time * 0.18)), 10.0);
      col = vec3(0.19, 0.035, 0.25) + vec3(0.72, 0.25, 0.55) * (bloom + spokes * 0.36);
    } else if (uVisual == 2) {
      vec2 grid = abs(fract(uv * vec2(12.0, 7.0) - time * 0.12) - 0.5);
      float lines = 1.0 - smoothstep(0.46, 0.5, min(grid.x, grid.y));
      float reveal = smoothstep(-0.2, 0.8, uv.x - abs(uv.y - 0.5) * 0.3 + sin(time * 0.35) * 0.2);
      col = vec3(0.7, 0.85, 0.22) * lines * reveal + vec3(0.1, 0.18, 0.15) * reveal;
    } else if (uVisual == 3) {
      float caustic = sin(p.x * 10.0 + sin(p.y * 8.0 + time) * 2.0)
        * sin(p.y * 11.0 - time * 0.7);
      caustic = pow(max(0.0, caustic * 0.5 + 0.5), 4.0);
      col = vec3(0.025, 0.35, 0.42) + vec3(0.2, 0.8, 0.72) * caustic;
    } else if (uVisual == 4) {
      float emberNoise = noise21(p * 6.0 + vec2(0.0, -time * 0.4));
      float sparks = pow(max(0.0, sin(p.y * 11.0 - time * 2.0 + p.x * 3.0)), 8.0);
      col = vec3(0.14, 0.025, 0.065) + vec3(1.0, 0.25, 0.34) * emberNoise * 0.75
        + vec3(1.0, 0.82, 0.43) * sparks * 0.4;
    } else if (uVisual == 5) {
      float sweep = 1.0 - smoothstep(0.0, 0.04, abs(fract(uv.x - time * 0.12) - 0.5));
      float bands = 0.5 + 0.5 * sin(uv.y * 17.0 + time * 1.4);
      col = palette(uv.y * 0.45 + time * 0.03,
        vec3(0.035, 0.08, 0.28), vec3(0.23, 0.45, 0.6),
        vec3(1.0), vec3(0.1, 0.45, 0.82)) * (0.2 + sweep * bands);
    } else if (uVisual == 6) {
      float angle = atan(p.y, p.x);
      float radius = length(p);
      float mandala = abs(sin(angle * 6.0 + radius * 9.0 - time * 0.12));
      float rings = abs(sin(radius * 18.0 - time * 0.3));
      float pattern = pow(1.0 - mandala, 8.0) * 0.7 + pow(1.0 - rings, 12.0) * 0.35;
      col = vec3(0.2, 0.12, 0.025) + vec3(0.86, 0.95, 0.3) * pattern;
    } else if (uVisual == 7 || uVisual == 9) {
      float stars = step(0.994, hash21(floor(uv * vec2(90.0, 50.0))));
      float nebula = noise21(uv * 5.0 + time * 0.025);
      float drift = 0.35 + 0.65 * sin(uv.x * 6.0 + uv.y * 4.0 - time * 0.22);
      col = vec3(0.025, 0.035, 0.16) + vec3(0.25, 0.2, 0.75) * nebula * drift
        + vec3(0.55, 0.7, 1.0) * stars;
    } else if (uVisual == 8) {
      float rays = pow(abs(cos(atan(p.y, p.x) * 8.0 + time * 0.12)), 12.0);
      float rings = pow(1.0 - abs(sin(length(p) * 13.0 - time * 0.4)), 10.0);
      col = vec3(0.18, 0.1, 0.035) + vec3(1.0, 0.72, 0.35) * (rays * 0.55 + rings * 0.65);
    } else if (uVisual == 10) {
      float metalFlow = sin(p.x * 8.0 + sin(p.y * 5.0 + time * 0.7) * 2.4);
      float reflection = pow(max(0.0, 0.5 + 0.5 * metalFlow), 8.0);
      float brushed = 0.5 + 0.5 * sin(p.y * 38.0 + metalFlow * 2.0);
      col = vec3(0.08, 0.17, 0.2) + vec3(0.38, 0.82, 0.82) * (reflection * 0.78 + brushed * 0.12);
    } else if (uVisual == 11) {
      float scan = step(0.48, fract(uv.y * 24.0 + time * 0.18));
      float blocks = step(0.45, hash21(floor(vec2(uv.x * 18.0 + floor(time * 4.0), uv.y * 28.0))));
      float glitch = step(0.78, noise21(uv * vec2(11.0, 5.0) + floor(time * 5.0)));
      col = vec3(0.09, 0.025, 0.12) + vec3(1.0, 0.25, 0.4) * blocks * scan
        + vec3(0.18, 0.92, 0.82) * glitch;
    } else if (uVisual == 12) {
      float leafVein = abs(sin(p.x * 5.0 + sin(p.y * 3.0 + time * 0.2) * 2.0));
      float canopy = noise21(p * 4.0 + vec2(0.0, time * 0.08));
      float glow = pow(1.0 - leafVein, 5.0) * canopy;
      col = vec3(0.025, 0.12, 0.075) + vec3(0.65, 0.9, 0.28) * (canopy * 0.45 + glow);
    } else if (uVisual == 13) {
      vec2 cell = fract(uv * vec2(9.0, 6.0) + 0.5) - 0.5;
      float shard = step(0.25, sin((cell.x + cell.y) * 9.0 + time * 0.2));
      float burst = pow(max(0.0, 1.0 - length(uv - 0.5) * 1.2), 3.0);
      col = vec3(0.05, 0.12, 0.18) + vec3(0.25, 0.95, 0.85) * (shard * 0.38 + burst * 0.82);
      col *= 0.6 + 0.4 * noise21(uv * 12.0);
    } else {
      float stars = step(0.994, hash21(floor(uv * vec2(90.0, 50.0))));
      float nebula = noise21(uv * 5.0 + time * 0.025);
      col = vec3(0.025, 0.035, 0.16) + vec3(0.25, 0.2, 0.75) * nebula
        + vec3(0.55, 0.7, 1.0) * stars;
    }

    float facing = 0.42 + 0.58 * max(dot(normalize(vWorldNormal), normalize(vec3(0.15, 0.35, 1.0))), 0.0);
    float gray = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(gray), col, uIntensity) * uTint * uBrightness * facing;
    col = 1.0 - exp(-max(col, vec3(0.0)) * 1.6);
    gl_FragColor = vec4(col, 1.0);
  }
`;

function makeDefaultProjects() {
  return Object.fromEntries(BUILDINGS.map((building) => [
    building.id,
    building.kind === "facade" ? { windows: VISUALS[0].id } : {},
  ]));
}

function randomVisualId() {
  return VISUALS[Math.floor(Math.random() * VISUALS.length)].id;
}

function Part({ id, selectedLayerId, onSelectLayer, pointerStartRef, children }) {
  const handlePointerDown = (event) => {
    pointerStartRef.current = {
      x: event.nativeEvent.clientX,
      y: event.nativeEvent.clientY,
    };
  };

  const handleClick = (event) => {
    const start = pointerStartRef.current;
    const end = event.nativeEvent;
    if (!start || Math.hypot(end.clientX - start.x, end.clientY - start.y) > 7) return;
    onSelectLayer(id);
  };

  return (
    <group onPointerDown={handlePointerDown} onClick={handleClick}>
      {children(selectedLayerId === id)}
    </group>
  );
}

function Surface({ material, selected, geometry = "box", args, position, rotation, scale }) {
  const modelView = useContext(ModelViewContext);
  return (
    <mesh
      material={material}
      position={position}
      rotation={rotation}
      scale={scale}
      castShadow
      receiveShadow
    >
      {geometry === "box" && <boxGeometry args={args} />}
      {geometry === "cylinder" && <cylinderGeometry args={args} />}
      {geometry === "plane" && <planeGeometry args={args} />}
      {geometry === "sphere" && <sphereGeometry args={args} />}
      {geometry === "shape" && <shapeGeometry args={args} />}
      {(selected || modelView) && <Edges color="#61f2dc" threshold={12} />}
    </mesh>
  );
}

function FacadeModel(props) {
  const { PartView, materials, baseMaterial, selectedLayerId, onSelectLayer, pointerStartRef } = props;
  const triangle = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-3.75, 0);
    shape.lineTo(3.75, 0);
    shape.lineTo(0, 1.42);
    shape.closePath();
    return shape;
  }, []);

  return (
    <group>
      <PartView id="wall" material={materials.wall || baseMaterial} selectedLayerId={selectedLayerId} onSelectLayer={onSelectLayer} pointerStartRef={pointerStartRef}>
        {(selected) => (
          <>
            <Surface material={materials.wall || baseMaterial} selected={selected} args={[7.6, 4, 0.48]} position={[0, 2.3, 0]} />
            <Surface material={materials.wall || baseMaterial} selected={selected} args={[8.2, 0.4, 0.84]} position={[0, 0.2, 0.04]} />
          </>
        )}
      </PartView>
      <PartView id="windows" selectedLayerId={selectedLayerId} onSelectLayer={onSelectLayer} pointerStartRef={pointerStartRef}>
        {(selected) => (
          <group>
            {FACADE_WINDOW_X.map((x) => FACADE_WINDOW_Y.map((y) => (
              <group key={`${x}-${y}`} position={[x, y, 0.29]}>
                <Surface material={materials.windows || baseMaterial} selected={selected} args={[1.12, 1.18, 0.13]} />
                <Surface material={materials.windows || baseMaterial} selected={selected} args={[0.82, 0.86, 0.08]} position={[0, 0, 0.08]} />
              </group>
            )))}
          </group>
        )}
      </PartView>
      <PartView id="pillars" selectedLayerId={selectedLayerId} onSelectLayer={onSelectLayer} pointerStartRef={pointerStartRef}>
        {(selected) => (
          <group>
            {FACADE_COLUMN_X.map((x) => (
              <group key={x} position={[x, 0, 0.52]}>
                <Surface material={materials.pillars || baseMaterial} selected={selected} args={[0.34, 2.92, 0.48]} position={[0, 2.16, 0]} />
                <Surface material={materials.pillars || baseMaterial} selected={selected} args={[0.52, 0.22, 0.68]} position={[0, 3.73, 0]} />
                <Surface material={materials.pillars || baseMaterial} selected={selected} args={[0.52, 0.22, 0.68]} position={[0, 0.59, 0]} />
              </group>
            ))}
          </group>
        )}
      </PartView>
      <PartView id="ledges" selectedLayerId={selectedLayerId} onSelectLayer={onSelectLayer} pointerStartRef={pointerStartRef}>
        {(selected) => (
          <>
            <Surface material={materials.ledges || baseMaterial} selected={selected} args={[8.05, 0.18, 0.82]} position={[0, 0.43, 0.04]} />
            <Surface material={materials.ledges || baseMaterial} selected={selected} args={[8.05, 0.2, 0.82]} position={[0, 3.92, 0.04]} />
            <Surface material={materials.ledges || baseMaterial} selected={selected} args={[8.2, 0.2, 0.86]} position={[0, 4.2, 0.04]} />
          </>
        )}
      </PartView>
      <PartView id="pediment" selectedLayerId={selectedLayerId} onSelectLayer={onSelectLayer} pointerStartRef={pointerStartRef}>
        {(selected) => (
          <>
            <Surface material={materials.pediment || baseMaterial} selected={selected} geometry="shape" args={[triangle]} position={[0, 4.3, 0.26]} />
            <Surface material={materials.pediment || baseMaterial} selected={selected} args={[7.9, 0.22, 0.75]} position={[0, 4.3, 0.08]} />
          </>
        )}
      </PartView>
    </group>
  );
}

function ProjectionWallModel(props) {
  const { PartView, materials, baseMaterial, selectedLayerId, onSelectLayer, pointerStartRef } = props;
  const panelX = [-2.42, 0, 2.42];
  const layerIds = ["left-panel", "centre-panel", "right-panel"];
  return (
    <group>
      <PartView id="frame" selectedLayerId={selectedLayerId} onSelectLayer={onSelectLayer} pointerStartRef={pointerStartRef}>
        {(selected) => (
          <>
            <Surface material={materials.frame || baseMaterial} selected={selected} args={[7.5, 4.36, 0.36]} position={[0, 2.2, -0.1]} />
            <Surface material={baseMaterial} selected={selected} args={[7.25, 4.08, 0.12]} position={[0, 2.2, 0.12]} />
          </>
        )}
      </PartView>
      {layerIds.map((id, index) => (
        <PartView key={id} id={id} selectedLayerId={selectedLayerId} onSelectLayer={onSelectLayer} pointerStartRef={pointerStartRef}>
          {(selected) => (
            <Surface
              material={materials[id] || baseMaterial}
              selected={selected}
              args={[2.38, 4.02, 0.12]}
              position={[panelX[index], 2.2, 0.23]}
            />
          )}
        </PartView>
      ))}
    </group>
  );
}

function ImmersiveWallModel(props) {
  const { PartView, materials, baseMaterial, selectedLayerId, onSelectLayer, pointerStartRef } = props;
  const segments = BUILDINGS.find((building) => building.kind === "cylinder").layers;
  return (
    <group position={[0, 0, 0]}>
      {segments.map((layer, index) => (
        <PartView key={layer.id} id={layer.id} selectedLayerId={selectedLayerId} onSelectLayer={onSelectLayer} pointerStartRef={pointerStartRef}>
          {(selected) => (
            <Surface
              geometry="cylinder"
              material={materials[layer.id] || baseMaterial}
              selected={selected}
              args={[3.25, 3.25, 3.25, 24, 1, true, -Math.PI / 2 + index * 0.775, 0.735]}
              position={[0, 1.63, 0]}
              rotation={[0, 0, 0]}
            />
          )}
        </PartView>
      ))}
    </group>
  );
}

function CubeModel(props) {
  const { PartView, materials, baseMaterial, selectedLayerId, onSelectLayer, pointerStartRef } = props;
  const planeArgs = [3.2, 3.2];
  return (
    <group position={[0, 1.7, 0]}>
      <PartView id="left-face" selectedLayerId={selectedLayerId} onSelectLayer={onSelectLayer} pointerStartRef={pointerStartRef}>
        {(selected) => <Surface geometry="plane" material={materials["left-face"] || baseMaterial} selected={selected} args={planeArgs} position={[-1.61, 0, 0]} rotation={[0, -Math.PI / 2, 0]} />}
      </PartView>
      <PartView id="right-face" selectedLayerId={selectedLayerId} onSelectLayer={onSelectLayer} pointerStartRef={pointerStartRef}>
        {(selected) => <Surface geometry="plane" material={materials["right-face"] || baseMaterial} selected={selected} args={planeArgs} position={[1.61, 0, 0]} rotation={[0, Math.PI / 2, 0]} />}
      </PartView>
      <PartView id="top-face" selectedLayerId={selectedLayerId} onSelectLayer={onSelectLayer} pointerStartRef={pointerStartRef}>
        {(selected) => <Surface geometry="plane" material={materials["top-face"] || baseMaterial} selected={selected} args={planeArgs} position={[0, 1.61, 0]} rotation={[-Math.PI / 2, 0, 0]} />}
      </PartView>
      <PartView id="back-faces" selectedLayerId={selectedLayerId} onSelectLayer={onSelectLayer} pointerStartRef={pointerStartRef}>
        {(selected) => (
          <>
            <Surface geometry="plane" material={materials["back-faces"] || baseMaterial} selected={selected} args={planeArgs} position={[0, 0, -1.61]} rotation={[0, Math.PI, 0]} />
            <Surface geometry="plane" material={materials["back-faces"] || baseMaterial} selected={selected} args={planeArgs} position={[0, -1.61, 0]} rotation={[Math.PI / 2, 0, 0]} />
          </>
        )}
      </PartView>
    </group>
  );
}

function BuddhaModel(props) {
  const { PartView, selectedLayerId, onSelectLayer, pointerStartRef } = props;
  const { scene } = useGLTF(BUDDHA_MODEL_URL);
  const mesh = useMemo(() => {
    let modelMesh = null;
    scene.traverse((object) => {
      if (object.isMesh) modelMesh = object;
    });
    if (!modelMesh) throw new Error("The Buddha model does not contain a mesh.");
    return modelMesh;
  }, [scene]);
  const layerGeometries = useMemo(() => {
    const sourceGeometry = mesh.geometry;
    const position = sourceGeometry.getAttribute("position");
    const sourceIndex = sourceGeometry.index;
    if (!position || !sourceIndex) throw new Error("The Buddha mesh must be indexed and have positions.");

    sourceGeometry.computeBoundingBox();
    const bounds = sourceGeometry.boundingBox;
    const height = bounds.max.y - bounds.min.y;
    const haloCenterY = bounds.min.y + height * BUDDHA_SEGMENTATION.haloCenterY;
    const indicesByLayer = BUDDHA_LAYERS.map(() => []);

    for (let index = 0; index < sourceIndex.count; index += 3) {
      const a = sourceIndex.getX(index);
      const b = sourceIndex.getX(index + 1);
      const c = sourceIndex.getX(index + 2);
      const centerX = (position.getX(a) + position.getX(b) + position.getX(c)) / 3;
      const centerY = (position.getY(a) + position.getY(b) + position.getY(c)) / 3;
      const centerZ = (position.getZ(a) + position.getZ(b) + position.getZ(c)) / 3;
      const heightFraction = (centerY - bounds.min.y) / height;
      const haloDistanceSquared = (
        (centerX / BUDDHA_SEGMENTATION.haloRadiusX) ** 2
        + ((centerY - haloCenterY) / BUDDHA_SEGMENTATION.haloRadiusY) ** 2
      );
      const isHalo = heightFraction >= BUDDHA_SEGMENTATION.haloBottom
        && centerZ <= BUDDHA_SEGMENTATION.haloBackZ
        && haloDistanceSquared >= BUDDHA_SEGMENTATION.haloInnerRadius ** 2;
      const isPedestal = heightFraction < BUDDHA_SEGMENTATION.pedestalTop;
      const isRelief = isPedestal
        && heightFraction >= BUDDHA_SEGMENTATION.reliefBottom
        && heightFraction <= BUDDHA_SEGMENTATION.reliefTop
        && centerZ >= BUDDHA_SEGMENTATION.reliefFrontZ
        && BUDDHA_SEGMENTATION.reliefCenters.some(
          (center) => Math.abs(centerX - center) <= BUDDHA_SEGMENTATION.reliefHalfWidth,
        );
      const layerIndex = isHalo ? 0 : isPedestal ? (isRelief ? 2 : 3) : 1;
      indicesByLayer[layerIndex].push(a, b, c);
    }

    if (indicesByLayer.some((indices) => indices.length === 0)) {
      throw new Error("The Buddha mesh did not produce all expected projection layers.");
    }

    return BUDDHA_LAYERS.map((layer, index) => {
      const geometry = sourceGeometry.clone();
      geometry.setIndex(indicesByLayer[index]);
      geometry.clearGroups();
      return { id: layer.id, geometry };
    });
  }, [mesh]);

  return (
    <group position={[0, -0.05, 0]} scale={20}>
      {layerGeometries.map(({ id, geometry }) => (
        <PartView key={id} id={id} selectedLayerId={selectedLayerId} onSelectLayer={onSelectLayer} pointerStartRef={pointerStartRef}>
          {(_, material) => (
            <mesh
              geometry={geometry}
              position={mesh.position}
              rotation={mesh.rotation}
              scale={mesh.scale}
              material={material}
            />
          )}
        </PartView>
      ))}
    </group>
  );
}

function CameraRig({ controlsRef, building, frontVersion }) {
  const { size } = useThree();

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const targetY = building.kind === "cube" ? 1.7 : 2;
    const target = new THREE.Vector3(...(building.target || [0, targetY, 0]));
    const direction = new THREE.Vector3(...building.view).sub(target).normalize();
    let distance = new THREE.Vector3(...building.view).distanceTo(target);

    if (building.kind === "facade") {
      const halfFovTangent = Math.tan(THREE.MathUtils.degToRad(36) / 2);
      const aspect = size.width / Math.max(1, size.height);
      const widthFit = (8.4 * 1.12) / (2 * halfFovTangent * Math.max(aspect, 0.1));
      const heightFit = (6.2 * 1.12) / (2 * halfFovTangent);
      distance = Math.max(distance, widthFit, heightFit);
    }

    controls.object.position.copy(target).addScaledVector(direction, distance);
    controls.target.copy(target);
    controls.maxDistance = building.kind === "facade" ? 24 : 18;
    controls.update();
  }, [building, controlsRef, frontVersion, size.height, size.width]);
  return null;
}

function StageLoop({ playing, sharedUniforms }) {
  useFrame((_, delta) => {
    if (playing) {
      // eslint-disable-next-line react-hooks/immutability
      sharedUniforms.uTime.value += delta;
    }
  });
  return null;
}

function Stage({
  building,
  assignments,
  selectedLayerId,
  onSelectLayer,
  playing,
  brightness,
  intensity,
  animationSpeed,
  patternScale,
  tint,
  mappingMode,
  projectionEnabled,
  frontVersion,
  replayVersion,
  onCanvasReady,
  isVisible,
  reducedMotion,
}) {
  const controlsRef = useRef(null);
  const pointerStartRef = useRef(null);
  const sharedUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uBrightness: { value: 1 },
    uIntensity: { value: 1 },
    uSpeed: { value: 1 },
    uScale: { value: 1 },
    uTint: { value: new THREE.Vector3(1, 1, 1) },
    uMapping: { value: 1 },
    uProjectionType: { value: 0 },
  }), []);
  const materials = useMemo(() => Object.fromEntries(building.layers.map((layer) => [
    layer.id,
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: sharedUniforms.uTime,
        uBrightness: sharedUniforms.uBrightness,
        uIntensity: sharedUniforms.uIntensity,
        uSpeed: sharedUniforms.uSpeed,
        uScale: sharedUniforms.uScale,
        uTint: sharedUniforms.uTint,
        uMapping: sharedUniforms.uMapping,
        uProjectionType: { value: building.kind === "cylinder" ? 1 : building.kind === "cube" ? 2 : building.kind === "buddha" ? 3 : 0 },
        uVisual: { value: -1 },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      side: building.kind === "buddha" ? THREE.FrontSide : THREE.DoubleSide,
      toneMapped: false,
    }),
  ])), [building, sharedUniforms]);
  const baseMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#0a1a2c",
    roughness: 0.76,
    metalness: 0.16,
  }), []);
  const buddhaBaseMaterials = useMemo(() => Object.fromEntries(BUDDHA_LAYERS.map((layer) => [
    layer.id,
    new THREE.MeshStandardMaterial({
      color: layer.color,
      roughness: 0.76,
      metalness: 0.08,
    }),
  ])), []);

  useEffect(() => () => {
    Object.values(materials).forEach((material) => material.dispose());
  }, [materials]);

  useEffect(() => () => baseMaterial.dispose(), [baseMaterial]);
  useEffect(() => () => {
    Object.values(buddhaBaseMaterials).forEach((material) => material.dispose());
  }, [buddhaBaseMaterials]);

  useEffect(() => {
    const color = new THREE.Color(tint);
    // These uniforms belong to Three.js, not React state.
    // eslint-disable-next-line react-hooks/immutability
    sharedUniforms.uBrightness.value = brightness;
    sharedUniforms.uIntensity.value = intensity;
    sharedUniforms.uSpeed.value = animationSpeed;
    sharedUniforms.uScale.value = patternScale;
    sharedUniforms.uTint.value.set(color.r, color.g, color.b);
    sharedUniforms.uMapping.value = mappingMode === "surface" ? 1 : 0;
    sharedUniforms.uProjectionType.value = building.kind === "cylinder" ? 1 : building.kind === "cube" ? 2 : building.kind === "buddha" ? 3 : 0;
    building.layers.forEach((layer) => {
      const visualId = projectionEnabled ? assignments[layer.id] : null;
      materials[layer.id].uniforms.uVisual.value = visualId ? VISUAL_INDEX[visualId] : -1;
    });
  }, [animationSpeed, assignments, brightness, building, intensity, mappingMode, materials, patternScale, projectionEnabled, sharedUniforms, tint]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    sharedUniforms.uTime.value = 0;
  }, [replayVersion, sharedUniforms]);

  const PartView = useCallback((props) => (
    <Part {...props} onSelectLayer={onSelectLayer} pointerStartRef={pointerStartRef}>
      {(selected) => {
        const visualId = assignments[props.id];
        const fallbackMaterial = building.kind === "buddha" ? buddhaBaseMaterials[props.id] : baseMaterial;
        const material = projectionEnabled && visualId
          ? materials[props.id]
          : fallbackMaterial;
        return props.children(selected, material);
      }}
    </Part>
  ), [assignments, baseMaterial, buddhaBaseMaterials, building, materials, onSelectLayer, projectionEnabled]);

  const renderBuilding = () => {
    const props = {
      PartView,
      materials: projectionEnabled ? materials : {},
      baseMaterial,
      selectedLayerId,
      onSelectLayer,
      pointerStartRef,
    };
    if (building.kind === "facade") return <FacadeModel {...props} />;
    if (building.kind === "wall") return <ProjectionWallModel {...props} />;
    if (building.kind === "cylinder") return <ImmersiveWallModel {...props} />;
    if (building.kind === "buddha") return <BuddhaModel {...props} />;
    return <CubeModel {...props} />;
  };

  return (
    <Canvas
      frameloop={!isVisible ? "never" : reducedMotion ? "demand" : "always"}
      dpr={building.kind === "buddha" ? [1, 1.25] : [1, 1.75]}
      camera={{ position: building.view, fov: 36, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: "high-performance" }}
      shadows={building.kind !== "buddha"}
      fallback={<div className="fz-webgl-error">WebGL is unavailable in this browser. You can still explore the building and visual controls.</div>}
      onCreated={({ gl }) => onCanvasReady(gl.domElement)}
    >
      <color attach="background" args={["#061326"]} />
      <fog attach="fog" args={["#061326", 18, 38]} />
      <ambientLight intensity={0.72} />
      <directionalLight position={[5, 9, 8]} intensity={1.3} castShadow />
      <pointLight position={[0, 0.2, 0]} color="#50e8dd" intensity={0.8} distance={9} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]} receiveShadow>
        <circleGeometry args={[6.5, 64]} />
        <meshStandardMaterial color="#0a1a2c" roughness={0.88} metalness={0.18} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.065, 0]}>
        <circleGeometry args={[4.2, 48]} />
        <meshBasicMaterial color="#53e9df" transparent opacity={0.07} depthWrite={false} />
      </mesh>
      <gridHelper args={[13, 26, "#246274", "#132c43"]} position={[0, -0.05, 0]} />
      <StageLoop playing={playing} sharedUniforms={sharedUniforms} />
      <ModelViewContext.Provider value={!projectionEnabled}>
        {renderBuilding()}
      </ModelViewContext.Provider>
      <CameraRig controlsRef={controlsRef} building={building} frontVersion={frontVersion} />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={5}
        maxDistance={18}
        minPolarAngle={0.72}
        maxPolarAngle={Math.PI * 0.58}
        target={[0, building.kind === "cube" ? 1.7 : 2, 0]}
      />
    </Canvas>
  );
}

function Workspace({
  building,
  setBuildingId,
  assignments,
  setAssignments,
  selectedLayerId,
  setSelectedLayerId,
  playing,
  setPlaying,
  brightness,
  setBrightness,
  intensity,
  setIntensity,
  animationSpeed,
  setAnimationSpeed,
  patternScale,
  setPatternScale,
  tint,
  setTint,
  mappingMode,
  setMappingMode,
  projectionEnabled,
  setProjectionEnabled,
  onExit,
  lenisRef,
  isVisible,
  reducedMotion,
}) {
  const [category, setCategory] = useState("All");
  const [leftDrawerOpen, setLeftDrawerOpen] = useState(false);
  const [rightDrawerOpen, setRightDrawerOpen] = useState(false);
  const [surpriseEnabled, setSurpriseEnabled] = useState(false);
  const [frontVersion, setFrontVersion] = useState(0);
  const [replayVersion, setReplayVersion] = useState(0);
  const [webglCanvas, setWebglCanvas] = useState(null);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [screenshotData, setScreenshotData] = useState("");
  const [visitor, setVisitor] = useState({ name: "", company: "", email: "" });
  const [emailStatus, setEmailStatus] = useState("");
  const [sending, setSending] = useState(false);
  const overlayRef = useRef(null);
  const surpriseIntervalRef = useRef(null);
  const layers = assignments[building.id] || {};
  const activeLayer = building.layers.find((layer) => layer.id === selectedLayerId) || building.layers[0];
  const activeVisualId = layers[activeLayer.id];
  const activeVisual = VISUALS.find((visual) => visual.id === activeVisualId);
  const filteredVisuals = category === "All"
    ? VISUALS
    : VISUALS.filter((visual) => visual.category === category);

  useEffect(() => {
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const scrollY = window.scrollY;
    const lenis = lenisRef?.current;
    const lenisWasStopped = Boolean(lenis?.isStopped);

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    lenis?.stop();
    overlayRef.current?.focus();

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      if (lenis && !lenisWasStopped) lenis.start();
      window.scrollTo({ top: scrollY, left: 0, behavior: "auto" });
    };
  }, [lenisRef]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        if (saveModalOpen) setSaveModalOpen(false);
        else onExit();
        return;
      }
      if (event.key !== "Tab" || !overlayRef.current) return;

      const focusRoot = saveModalOpen
        ? overlayRef.current.querySelector(".fz-save-modal")
        : overlayRef.current;
      if (!focusRoot) return;
      const focusable = focusRoot.querySelectorAll(
        'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onExit, saveModalOpen]);

  useEffect(() => {
    if (!surpriseEnabled) {
      window.clearInterval(surpriseIntervalRef.current);
      return undefined;
    }
    surpriseIntervalRef.current = window.setInterval(() => {
      const nextBuilding = BUILDINGS[Math.floor(Math.random() * BUILDINGS.length)];
      setBuildingId(nextBuilding.id);
      setSelectedLayerId(nextBuilding.layers[0].id);
      setAssignments((current) => ({
        ...current,
        [nextBuilding.id]: Object.fromEntries(nextBuilding.layers.map((layer) => [layer.id, randomVisualId()])),
      }));
    }, 6500);
    return () => window.clearInterval(surpriseIntervalRef.current);
  }, [setAssignments, setBuildingId, setSelectedLayerId, surpriseEnabled]);

  useEffect(() => {
    if (!building.layers.some((layer) => layer.id === selectedLayerId)) {
      setSelectedLayerId(building.layers[0].id);
    }
  }, [building, selectedLayerId, setSelectedLayerId]);

  const chooseVisual = (visualId) => {
    setAssignments((current) => ({
      ...current,
      [building.id]: { ...(current[building.id] || {}), [activeLayer.id]: visualId },
    }));
    setSelectedLayerId(activeLayer.id);
  };

  const randomizeScene = () => {
    const nextBuilding = BUILDINGS[Math.floor(Math.random() * BUILDINGS.length)];
    setBuildingId(nextBuilding.id);
    setSelectedLayerId(nextBuilding.layers[0].id);
    setAssignments((current) => ({
      ...current,
      [nextBuilding.id]: Object.fromEntries(nextBuilding.layers.map((layer) => [layer.id, randomVisualId()])),
    }));
  };

  const applyToAll = () => {
    if (!activeVisualId) return;
    setAssignments((current) => ({
      ...current,
      [building.id]: Object.fromEntries(building.layers.map((layer) => [layer.id, activeVisualId])),
    }));
  };

  const clearAll = () => {
    setAssignments((current) => ({ ...current, [building.id]: {} }));
  };

  const resetProjection = () => {
    setBuildingId("facade");
    setAssignments(makeDefaultProjects());
    setSelectedLayerId("windows");
    setPlaying(true);
    setBrightness(1);
    setIntensity(1);
    setAnimationSpeed(1);
    setPatternScale(1);
    setTint("#ffffff");
    setMappingMode("surface");
    setProjectionEnabled(true);
    setSurpriseEnabled(false);
  };

  const takeScreenshot = () => {
    if (!webglCanvas) {
      setEmailStatus("The 3D view is not available, so a screenshot cannot be captured.");
      return;
    }
    try {
      const canvas = document.createElement("canvas");
      const bandHeight = 92;
      canvas.width = webglCanvas.width;
      canvas.height = webglCanvas.height + bandHeight;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Could not create a screenshot canvas.");
      context.fillStyle = "#061326";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(webglCanvas, 0, 0);
      context.fillStyle = "#0b2035";
      context.fillRect(0, webglCanvas.height, canvas.width, bandHeight);
      context.fillStyle = "#61f2dc";
      context.fillRect(0, webglCanvas.height, canvas.width, 2);
      context.fillStyle = "#f4efcf";
      context.font = "600 24px monospace";
      context.fillText("D/C SIGNAL OFFICE", 32, webglCanvas.height + 42);
      context.fillStyle = "#b1d0c8";
      context.font = "16px monospace";
      context.fillText(`Projection Study · ${building.name}`, 32, webglCanvas.height + 68);
      setScreenshotData(canvas.toDataURL("image/png"));
      setEmailStatus("");
      setSaveModalOpen(true);
    } catch (error) {
      setEmailStatus(error instanceof Error ? error.message : "The screenshot could not be captured.");
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    const imageLink = document.createElement("a");
    imageLink.href = screenshotData;
    imageLink.download = `dreamcatcher-fun-zone-${building.id}.png`;
    imageLink.click();

    const layerDetails = building.layers.map((layer) => {
      const assigned = VISUALS.find((visual) => visual.id === layers[layer.id]);
      return `${layer.name}: ${assigned ? assigned.title : "No visual"} | Tint: ${tint} | Mapping: ${mappingMode === "surface" ? "Surface-fit" : "Flat video"}`;
    }).join("\n");
    const message = [
      "Fun Zone projection mapping enquiry",
      `Building: ${building.name}`,
      `Selected layer: ${activeLayer.name}`,
      `Selected visual: ${activeVisual?.title || "None"}`,
      `Brightness: ${brightness.toFixed(2)}`,
      `Intensity: ${intensity.toFixed(2)}`,
      `Animation speed: ${animationSpeed.toFixed(2)}`,
      `Pattern scale: ${patternScale.toFixed(2)}`,
      `Mapping mode: ${mappingMode === "surface" ? "Surface-fit" : "Flat video"}`,
      "Layer assignments:",
      layerDetails,
    ].join("\n");

    setSending(true);
    setEmailStatus("");
    try {
      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        from_name: visitor.name.trim() || "Anonymous visitor",
        company: visitor.company.trim(),
        from_email: visitor.email.trim(),
        reply_to: visitor.email.trim(),
        project_type: "projection_mapping",
        message,
        to_email: ENQUIRY_RECIPIENT,
      }, EMAILJS_PUBLIC_KEY);
      setEmailStatus("Your image is saved and your enquiry has been sent.");
    } catch (error) {
      console.error("Fun Zone enquiry could not be sent.", error);
      setEmailStatus("Your image was downloaded, but the enquiry could not be sent. Please try again later.");
    } finally {
      setSending(false);
    }
  };

  const changeBuilding = (buildingId) => {
    const nextBuilding = BUILDINGS.find((item) => item.id === buildingId);
    if (!nextBuilding) return;
    setBuildingId(nextBuilding.id);
    setSelectedLayerId(nextBuilding.layers[0].id);
    setLeftDrawerOpen(false);
  };

  const workspace = (
    <div
      className="fz-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fz-workspace-heading"
      tabIndex={-1}
      ref={overlayRef}
    >
      <div className="fz-workspace">
        <header className="fz-topbar">
          <div className="fz-topbar-brand">
            <span className="fz-brand-mark" aria-hidden="true">DC</span>
            <div>
              <strong id="fz-workspace-heading">D/C LAB</strong>
              <span>TRANSMISSION 001 / LIVE MAPPING</span>
            </div>
          </div>
          <div className="fz-mobile-drawer-actions">
            <button type="button" className="fz-button fz-quiet" onClick={() => setLeftDrawerOpen(true)}>Buildings</button>
            <button type="button" className="fz-button fz-quiet" onClick={() => setRightDrawerOpen(true)}>Layers</button>
          </div>
          <div className="fz-topbar-actions">
            <button type="button" className="fz-button fz-quiet" onClick={resetProjection}>Reset projection</button>
            <button type="button" className="fz-button fz-exit" onClick={onExit}>Exit Secret Studio <span aria-hidden="true">×</span></button>
          </div>
        </header>

        {(leftDrawerOpen || rightDrawerOpen) && (
          <button type="button" className="fz-drawer-scrim" aria-label="Close panels" onClick={() => {
            setLeftDrawerOpen(false);
            setRightDrawerOpen(false);
          }} />
        )}

        <aside className={`fz-sidebar fz-sidebar-left${leftDrawerOpen ? " fz-drawer-open" : ""}`} aria-label="Choose a building">
          <div className="fz-panel-heading">
            <span className="fz-kicker">01 / SCENE</span>
            <h2>Buildings</h2>
            <button type="button" className="fz-drawer-close" onClick={() => setLeftDrawerOpen(false)} aria-label="Close buildings panel">×</button>
          </div>
          <div className="fz-building-list">
            {BUILDINGS.map((item, index) => (
              <button
                type="button"
                key={item.id}
                className={`fz-building-card${item.id === building.id ? " fz-active" : ""}`}
                aria-pressed={item.id === building.id}
                onClick={() => changeBuilding(item.id)}
              >
                <span className={`fz-building-icon fz-building-icon-${item.kind}`} aria-hidden="true">
                  <i /><i /><i />
                </span>
                <span className="fz-building-copy">
                  <small>0{index + 1}</small>
                  <strong>{item.name}</strong>
                  <span>{item.description}</span>
                </span>
                <span className="fz-active-indicator" aria-hidden="true" />
              </button>
            ))}
          </div>
          <p className="fz-sidebar-note">Select a building to load its projection surfaces.</p>
        </aside>

        <main className="fz-stage-column">
          <div className="fz-stage-toolbar" aria-label="Viewport controls">
            <button type="button" className="fz-button fz-quiet" onClick={() => setFrontVersion((version) => version + 1)}>Front view</button>
            <button
              type="button"
              className={`fz-button fz-toggle${projectionEnabled ? " fz-selected" : ""}`}
              aria-pressed={projectionEnabled}
              onClick={() => setProjectionEnabled((enabled) => !enabled)}
            >
              {projectionEnabled ? "Projection view" : "Model view"}
            </button>
            <button type="button" className="fz-button fz-quiet" onClick={randomizeScene}>Random</button>
            <button
              type="button"
              className={`fz-button fz-quiet${surpriseEnabled ? " fz-selected" : ""}`}
              aria-pressed={surpriseEnabled}
              onClick={() => setSurpriseEnabled((enabled) => !enabled)}
            >
              {surpriseEnabled ? "Stop surprise" : "Surprise me"}
            </button>
            <button type="button" className="fz-button fz-quiet" onClick={takeScreenshot}>Screenshot</button>
            <button
              type="button"
              className="fz-button fz-quiet"
              onClick={() => {
                if (!document.fullscreenElement) overlayRef.current?.requestFullscreen?.();
                else document.exitFullscreen?.();
              }}
            >
              Full screen
            </button>
          </div>
          <div className="fz-stage-canvas">
            <Stage
              building={building}
              assignments={layers}
              selectedLayerId={selectedLayerId}
              onSelectLayer={(id) => {
                setSelectedLayerId(id);
                setRightDrawerOpen(false);
              }}
              playing={playing}
              brightness={brightness}
              intensity={intensity}
              animationSpeed={animationSpeed}
              patternScale={patternScale}
              tint={tint}
              mappingMode={mappingMode}
              projectionEnabled={projectionEnabled}
              frontVersion={frontVersion}
              replayVersion={replayVersion}
              onCanvasReady={setWebglCanvas}
              isVisible={isVisible}
              reducedMotion={reducedMotion}
            />
            <div className="fz-vignette" aria-hidden="true" />
            <div className="fz-stage-instructions">DRAG TO ORBIT <span>·</span> SCROLL TO ZOOM</div>
            <div className="fz-technique-card">
              <span className="fz-kicker">MAPPING NOTE / {activeLayer.name.toUpperCase()}</span>
              <p>{building.technique}</p>
            </div>
          </div>
          <div className="fz-viewport-footer">
            <span><i className="fz-live-dot" /> LIVE PREVIEW</span>
            <span>{building.name} <i>/</i> {activeLayer.name}</span>
          </div>
        </main>

        <aside className={`fz-sidebar fz-sidebar-right${rightDrawerOpen ? " fz-drawer-open" : ""}`} aria-label="Projection controls">
          <div className="fz-panel-heading">
            <span className="fz-kicker">02 / SURFACES</span>
            <h2>Layers</h2>
            <button type="button" className="fz-drawer-close" onClick={() => setRightDrawerOpen(false)} aria-label="Close layers panel">×</button>
          </div>
          <div className="fz-layer-list">
            {building.layers.map((layer, index) => {
              const visual = VISUALS.find((item) => item.id === layers[layer.id]);
              return (
                <div key={layer.id} className={`fz-layer-row${selectedLayerId === layer.id ? " fz-active" : ""}`}>
                  <button
                    type="button"
                    className="fz-layer-select"
                    aria-pressed={selectedLayerId === layer.id}
                    onClick={() => {
                      setSelectedLayerId(layer.id);
                      setRightDrawerOpen(false);
                    }}
                  >
                    <span className="fz-layer-number">0{index + 1}</span>
                    <span className="fz-layer-labels">
                      <strong>{layer.name}</strong>
                      <span>{visual ? visual.title : "Unlit surface"}</span>
                    </span>
                    {visual && <span className={`fz-mini-visual fz-mini-${visual.id}`} aria-label={`${visual.title} thumbnail`} />}
                  </button>
                  {visual && (
                    <button
                      type="button"
                      className="fz-clear-layer"
                      aria-label={`Clear visual from ${layer.name}`}
                      onClick={() => setAssignments((current) => {
                        const next = { ...(current[building.id] || {}) };
                        delete next[layer.id];
                        return { ...current, [building.id]: next };
                      })}
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <div className="fz-layer-actions">
            <button type="button" className="fz-button fz-subtle" disabled={!activeVisualId} onClick={applyToAll}>Apply to all layers</button>
            <button type="button" className="fz-text-button" onClick={clearAll}>Clear all</button>
          </div>

          <section className="fz-control-section" aria-labelledby="fz-library-heading">
            <div className="fz-section-title">
              <span className="fz-kicker">03 / VISUALS</span>
              <h3 id="fz-library-heading">Visual library</h3>
            </div>
            <div className="fz-category-list" aria-label="Filter visuals by category">
              {CATEGORY_NAMES.map((name) => (
                <button
                  type="button"
                  key={name}
                  className={`fz-category-chip${category === name ? " fz-selected" : ""}`}
                  aria-pressed={category === name}
                  onClick={() => setCategory(name)}
                >
                  {name}
                </button>
              ))}
            </div>
            <div className="fz-visual-grid">
              {filteredVisuals.map((visual) => (
                <button
                  type="button"
                  key={visual.id}
                  className={`fz-visual-card${activeVisualId === visual.id ? " fz-active" : ""}`}
                  aria-pressed={activeVisualId === visual.id}
                  onClick={() => chooseVisual(visual.id)}
                >
                  <span className={`fz-visual-thumb fz-thumb-${visual.id}`} style={{ "--fz-hue": visual.hue }} aria-hidden="true">
                    <i />
                  </span>
                  <span className="fz-visual-title">{visual.title}</span>
                  <span className="fz-visual-category">{visual.category}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="fz-control-section fz-playback-section" aria-labelledby="fz-playback-heading">
            <div className="fz-section-title">
              <span className="fz-kicker">04 / OUTPUT</span>
              <h3 id="fz-playback-heading">Playback &amp; light</h3>
            </div>
            <div className="fz-playback-actions">
              <button type="button" className="fz-button fz-subtle" aria-pressed={playing} onClick={() => setPlaying((value) => !value)}>
                {playing ? "Pause" : "Play"}
              </button>
              <button type="button" className="fz-button fz-quiet" onClick={() => setReplayVersion((version) => version + 1)}>
                Replay
              </button>
            </div>
            <RangeControl label="Brightness" value={brightness} min={0.2} max={2} step={0.01} onChange={setBrightness} />
            <RangeControl label="Intensity" value={intensity} min={0} max={2} step={0.01} onChange={setIntensity} />
            <RangeControl label="Animation speed" value={animationSpeed} min={0.1} max={2.5} step={0.01} onChange={setAnimationSpeed} />
            <RangeControl label="Pattern scale" value={patternScale} min={0.5} max={3} step={0.01} onChange={setPatternScale} />
            <div className="fz-tint-control">
              <span>Tint</span>
              <div className="fz-tint-swatches">
                {[
                  ["White", "#ffffff"],
                  ["Phosphor", "#61f2dc"],
                  ["Coral", "#ff7087"],
                  ["Signal lime", "#d9f36a"],
                ].map(([label, color]) => (
                  <button
                    type="button"
                    key={color}
                    className={`fz-tint-swatch${tint.toLowerCase() === color.toLowerCase() ? " fz-active" : ""}`}
                    style={{ "--fz-swatch": color }}
                    aria-label={`${label} tint`}
                    aria-pressed={tint.toLowerCase() === color.toLowerCase()}
                    onClick={() => setTint(color)}
                  />
                ))}
                <label className="fz-custom-tint" aria-label="Choose custom tint">
                  <input type="color" value={tint} onChange={(event) => setTint(event.target.value)} />
                  <span aria-hidden="true">+</span>
                </label>
              </div>
            </div>
            <div className="fz-mapping-control">
              <span>Mapping</span>
              <div role="group" aria-label="Projection mapping mode" className="fz-segmented">
                <button type="button" aria-pressed={mappingMode === "surface"} className={mappingMode === "surface" ? "fz-selected" : ""} onClick={() => setMappingMode("surface")}>Surface-fit</button>
                <button type="button" aria-pressed={mappingMode === "flat"} className={mappingMode === "flat" ? "fz-selected" : ""} onClick={() => setMappingMode("flat")}>Flat video</button>
              </div>
            </div>
          </section>
        </aside>
      </div>

      {saveModalOpen && (
        <div className="fz-modal-backdrop">
          <section className="fz-save-modal" role="dialog" aria-modal="true" aria-labelledby="fz-save-heading">
            <button type="button" className="fz-modal-close" aria-label="Close save dialog" onClick={() => setSaveModalOpen(false)}>×</button>
            <span className="fz-kicker">SAVE YOUR LOOK</span>
            <h2 id="fz-save-heading">Keep this projection.</h2>
            <img className="fz-screenshot-preview" src={screenshotData} alt={`Screenshot of ${building.name} projection`} />
            <p className="fz-privacy-copy">
              The image downloads to your device. If you send the form, we receive the building and layer visuals shown here plus any details you choose to add. No location, IP address or other automatic data is collected. The image is not attached to the email.
            </p>
            <form className="fz-visitor-form" onSubmit={handleSave}>
              <label>Name <input value={visitor.name} onChange={(event) => setVisitor((current) => ({ ...current, name: event.target.value }))} autoComplete="name" /></label>
              <label>Brand / Company <input value={visitor.company} onChange={(event) => setVisitor((current) => ({ ...current, company: event.target.value }))} autoComplete="organization" /></label>
              <label>Email <input type="email" value={visitor.email} onChange={(event) => setVisitor((current) => ({ ...current, email: event.target.value }))} autoComplete="email" /></label>
              <button type="submit" className="fz-button fz-primary" disabled={sending}>
                {sending ? "Sending…" : "Download & send enquiry"}
              </button>
            </form>
            {emailStatus && <p className="fz-email-status" role="status">{emailStatus}</p>}
          </section>
        </div>
      )}
      {!saveModalOpen && emailStatus && <p className="fz-workspace-status" role="status">{emailStatus}</p>}
    </div>
  );
  return workspace;
}

function RangeControl({ label, value, min, max, step, onChange }) {
  return (
    <label className="fz-range-control">
      <span>{label}<output>{Number(value).toFixed(2)}</output></span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

export default function FunZone({ lenisRef, open = false, onOpenChange, isVisible = true, reducedMotion = false }) {
  const [workspaceOpen, setWorkspaceOpen] = useState(open);
  const [buildingId, setBuildingId] = useState("facade");
  const [assignments, setAssignments] = useState(makeDefaultProjects);
  const [selectedLayerId, setSelectedLayerId] = useState("windows");
  const [playing, setPlaying] = useState(true);
  const [brightness, setBrightness] = useState(1);
  const [intensity, setIntensity] = useState(1);
  const [animationSpeed, setAnimationSpeed] = useState(1);
  const [patternScale, setPatternScale] = useState(1);
  const [tint, setTint] = useState("#ffffff");
  const [mappingMode, setMappingMode] = useState("surface");
  const [projectionEnabled, setProjectionEnabled] = useState(true);
  const building = BUILDINGS.find((item) => item.id === buildingId) || BUILDINGS[0];

  useEffect(() => {
    setWorkspaceOpen(open);
  }, [open]);

  const closeWorkspace = useCallback(() => {
    setWorkspaceOpen(false);
    onOpenChange?.(false);
  }, [onOpenChange]);

  return (
    <>
      {workspaceOpen && createPortal(
        <Workspace
          building={building}
          setBuildingId={setBuildingId}
          assignments={assignments}
          setAssignments={setAssignments}
          selectedLayerId={selectedLayerId}
          setSelectedLayerId={setSelectedLayerId}
          playing={playing}
          setPlaying={setPlaying}
          brightness={brightness}
          setBrightness={setBrightness}
          intensity={intensity}
          setIntensity={setIntensity}
          animationSpeed={animationSpeed}
          setAnimationSpeed={setAnimationSpeed}
          patternScale={patternScale}
          setPatternScale={setPatternScale}
          tint={tint}
          setTint={setTint}
          mappingMode={mappingMode}
          setMappingMode={setMappingMode}
          projectionEnabled={projectionEnabled}
          setProjectionEnabled={setProjectionEnabled}
          onExit={closeWorkspace}
          lenisRef={lenisRef}
          isVisible={isVisible}
          reducedMotion={reducedMotion}
        />,
        document.body,
      )}
    </>
  );
}
