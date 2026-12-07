import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Edges, OrbitControls } from "@react-three/drei";

const STORAGE_KEY = "dreamcatchers-secret-studio-creations";
const SHAPES = ["ICOSAHEDRON", "TORUS KNOT", "OCTAHEDRON", "DODECAHEDRON", "TORUS KNOT / VARIANT"];
const COLORS = ["#61f2dc", "#ff7087", "#d9f36a", "#f4d28c", "#898bff", "#8cc3ff"];
const BACKGROUNDS = ["#091828", "#0b1b31", "#101632", "#102820", "#20152b"];

function randomFromSeed(seed) {
  let state = seed >>> 0;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

function createArtwork(seed) {
  const random = randomFromSeed(seed || 1);
  return {
    shape: Math.floor(random() * SHAPES.length),
    color: COLORS[Math.floor(random() * COLORS.length)],
    accent: COLORS[Math.floor(random() * COLORS.length)],
    background: BACKGROUNDS[Math.floor(random() * BACKGROUNDS.length)],
    metalness: 0.35 + random() * 0.6,
    roughness: 0.13 + random() * 0.45,
    speed: 0.08 + random() * 0.3,
    scale: 0.78 + random() * 0.48,
    ring: random() > 0.35,
  };
}

function getShapeGeometry(shape) {
  if (shape === 1) return <torusKnotGeometry args={[1.12, 0.31, 180, 24, 2, 3]} />;
  if (shape === 2) return <octahedronGeometry args={[1.55, 1]} />;
  if (shape === 3) return <dodecahedronGeometry args={[1.42, 1]} />;
  if (shape === 4) return <torusKnotGeometry args={[0.95, 0.3, 180, 22, 3, 2]} />;
  return <icosahedronGeometry args={[1.45, 2]} />;
}

function Artwork({ artwork, playing, reducedMotion }) {
  const groupRef = useRef(null);

  useFrame((_, delta) => {
    if (playing && !reducedMotion && groupRef.current) {
      groupRef.current.rotation.y += delta * artwork.speed;
      groupRef.current.rotation.x += delta * artwork.speed * 0.36;
    }
  });

  return (
    <group ref={groupRef} scale={artwork.scale}>
      <mesh>
        {getShapeGeometry(artwork.shape)}
        <meshPhysicalMaterial
          color={artwork.color}
          metalness={artwork.metalness}
          roughness={artwork.roughness}
          clearcoat={0.9}
          clearcoatRoughness={0.13}
          emissive={artwork.color}
          emissiveIntensity={0.12}
          flatShading={artwork.shape === 0 || artwork.shape === 2}
        />
        <Edges color={artwork.accent} threshold={22} />
      </mesh>
      {artwork.ring && (
        <mesh rotation={[0.72, 0.3, 0.2]}>
          <torusGeometry args={[2, 0.012, 8, 120]} />
          <meshBasicMaterial color={artwork.accent} transparent opacity={0.72} />
        </mesh>
      )}
      <mesh rotation={[1.1, -0.5, 0.4]}>
        <torusGeometry args={[2.3, 0.006, 8, 120]} />
        <meshBasicMaterial color="#f4efcf" transparent opacity={0.34} />
      </mesh>
    </group>
  );
}

function makeSeed() {
  const values = new Uint32Array(1);
  if (window.crypto?.getRandomValues) window.crypto.getRandomValues(values);
  else values[0] = Math.floor(Math.random() * 4294967295);
  return values[0] || 1;
}

function readFavorites() {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) return [];
  const parsed = JSON.parse(saved);
  if (!Array.isArray(parsed)) throw new Error("Saved creations are not in the expected format.");
  return parsed.filter((item) => Number.isSafeInteger(item?.seed) && item.seed > 0);
}

function loadFavorites() {
  try {
    return { favorites: readFavorites(), message: "" };
  } catch (error) {
    console.error("Secret Studio saved creations could not be read.", error);
    return { favorites: [], message: "Saved creations could not be read from this browser." };
  }
}

export default function SecretStudioRandom({ reducedMotion, isVisible }) {
  const [seed, setSeed] = useState(() => makeSeed());
  const [playing, setPlaying] = useState(true);
  const [savedState, setSavedState] = useState(loadFavorites);
  const { favorites, message: storageMessage } = savedState;
  const artwork = useMemo(() => createArtwork(seed), [seed]);

  const saveArtwork = () => {
    if (favorites.some((item) => item.seed === seed)) {
      setSavedState((current) => ({ ...current, message: "This creation is already saved." }));
      return;
    }
    const nextFavorites = [...favorites, { seed }];
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextFavorites));
      setSavedState({ favorites: nextFavorites, message: "Creation saved in this browser." });
    } catch (error) {
      console.error("Secret Studio creation could not be saved.", error);
      setSavedState((current) => ({ ...current, message: "Could not save this creation. Check browser storage settings." }));
    }
  };

  const removeFavorite = (favoriteSeed) => {
    const nextFavorites = favorites.filter((item) => item.seed !== favoriteSeed);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextFavorites));
      setSavedState({ favorites: nextFavorites, message: "Saved creation removed." });
    } catch (error) {
      console.error("Secret Studio saved creation could not be removed.", error);
      setSavedState((current) => ({ ...current, message: "Could not update saved creations in this browser." }));
    }
  };

  return (
    <div className="ss-exp-layout ss-exp-random">
      <div className="ss-exp-scene">
        <Canvas
          camera={{ position: [0, 0, 7.4], fov: 40 }}
          dpr={window.matchMedia("(max-width: 700px)").matches ? [1, 1.15] : [1, 1.5]}
          frameloop={!isVisible ? "never" : reducedMotion ? "demand" : "always"}
          gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
          fallback={<div className="ss-exp-webgl-fallback"><p>WebGL is unavailable. You can still generate and save reproducible artwork.</p></div>}
        >
          <color attach="background" args={[artwork.background]} />
          <ambientLight intensity={0.65} />
          <pointLight position={[3, 3, 5]} intensity={45} distance={13} color={artwork.accent} />
          <pointLight position={[-4, -2, 2]} intensity={18} distance={11} color={artwork.color} />
          <Artwork artwork={artwork} playing={playing} reducedMotion={reducedMotion} />
          <OrbitControls makeDefault enableDamping dampingFactor={0.07} minDistance={4} maxDistance={12} />
        </Canvas>
        <div className="ss-exp-artwork-seed">SEED / {seed} <span>·</span> {SHAPES[artwork.shape]}</div>
      </div>

      <aside className="ss-exp-controls" aria-label="Random creation controls">
        <div className="ss-exp-control-kicker">GENERATIVE ART / 04</div>
        <h2>Make the unknown.</h2>
        <p>Every seed creates a repeatable sculpture, material, palette, and movement.</p>
        <div className="ss-exp-control-row">
          <button type="button" className="ss-exp-control-button" onClick={() => setSeed(makeSeed())}>GENERATE SOMETHING WEIRD</button>
        </div>
        <div className="ss-exp-control-row">
          <button type="button" className="ss-exp-control-button" aria-pressed={playing} onClick={() => setPlaying((current) => !current)}>
            {playing ? "PAUSE" : "PLAY"}
          </button>
          <button type="button" className="ss-exp-control-button" onClick={saveArtwork}>SAVE FAVOURITE</button>
        </div>
        {reducedMotion && <p className="ss-exp-control-note">Reduced motion is enabled; rotate the sculpture by dragging.</p>}
        <div className="ss-exp-favorites">
          <h3>SAVED CREATIONS / {favorites.length}</h3>
          {favorites.map((favorite) => (
            <div className="ss-exp-favorite-entry" key={favorite.seed}>
              <button
                type="button"
                className="ss-exp-favorite"
                onClick={() => {
                  setSeed(favorite.seed);
                  setSavedState((current) => ({ ...current, message: `Restored seed ${favorite.seed}.` }));
                }}
              >
                <span>SEED {favorite.seed}</span><span>{SHAPES[createArtwork(favorite.seed).shape]}</span>
              </button>
              <button
                type="button"
                className="ss-exp-favorite-remove"
                aria-label={`Remove saved creation ${favorite.seed}`}
                onClick={() => removeFavorite(favorite.seed)}
              >
                ×
              </button>
            </div>
          ))}
          {favorites.length === 0 && <p className="ss-exp-control-note">Your saved pieces will appear here.</p>}
          <p className="ss-exp-storage-message" role="status" aria-live="polite">{storageMessage}</p>
        </div>
      </aside>
    </div>
  );
}
