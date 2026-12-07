import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Edges, OrbitControls } from "@react-three/drei";

function CameraAngle({ angle }) {
  const { camera } = useThree();

  useEffect(() => {
    const radians = (angle * Math.PI) / 180;
    camera.position.set(0, Math.sin(radians) * 8.7, Math.cos(radians) * 8.7);
    camera.lookAt(0, 0, 0);
  }, [angle, camera]);

  return null;
}

function ImpossibleStructure({ playing, reducedMotion }) {
  const structureRef = useRef(null);

  useFrame((_, delta) => {
    if (playing && !reducedMotion && structureRef.current) {
      structureRef.current.rotation.y += delta * 0.12;
    }
  });

  return (
    <group ref={structureRef}>
      <mesh position={[0, -1.42, 0]} rotation={[0, 0, 0]}>
        <boxGeometry args={[3.55, 0.38, 0.52]} />
        <meshStandardMaterial color="#157c88" metalness={0.74} roughness={0.27} />
        <Edges color="#72f5e1" threshold={10} />
      </mesh>
      <mesh position={[-1.52, 0.02, -0.02]} rotation={[0, 0, Math.PI / 3]}>
        <boxGeometry args={[3.7, 0.38, 0.52]} />
        <meshStandardMaterial color="#dc6a79" metalness={0.62} roughness={0.31} />
        <Edges color="#ffc1a8" threshold={10} />
      </mesh>
      <mesh position={[1.52, 0.02, 0.16]} rotation={[0, 0, -Math.PI / 3]}>
        <boxGeometry args={[3.7, 0.38, 0.52]} />
        <meshStandardMaterial color="#d1e65d" metalness={0.75} roughness={0.29} />
        <Edges color="#f4ff96" threshold={10} />
      </mesh>
      <mesh position={[0, 0, -0.55]}>
        <torusGeometry args={[0.8, 0.025, 8, 96]} />
        <meshBasicMaterial color="#78f3e0" transparent opacity={0.55} />
      </mesh>
      <mesh position={[0, 0, 0.58]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.46, 0.018, 8, 80]} />
        <meshBasicMaterial color="#ff7087" transparent opacity={0.7} />
      </mesh>
    </group>
  );
}

export default function SecretStudioReality({ reducedMotion, isVisible }) {
  const [cameraAngle, setCameraAngle] = useState(8);
  const [playing, setPlaying] = useState(true);

  return (
    <div className="ss-exp-layout ss-exp-reality">
      <div className="ss-exp-scene">
        <Canvas
          camera={{ position: [0, 1.2, 8.7], fov: 39, near: 0.1, far: 60 }}
          dpr={window.matchMedia("(max-width: 700px)").matches ? [1, 1.15] : [1, 1.5]}
          frameloop={!isVisible ? "never" : reducedMotion ? "demand" : "always"}
          gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
          fallback={<div className="ss-exp-webgl-fallback"><p>WebGL is unavailable. Use the camera-angle control to explore the illusion.</p></div>}
        >
          <color attach="background" args={["#08172c"]} />
          <fog attach="fog" args={["#08172c", 12, 24]} />
          <ambientLight intensity={0.82} />
          <directionalLight position={[4, 5, 6]} intensity={3.1} color="#c0fff2" />
          <pointLight position={[-4, 0, 2]} intensity={16} distance={11} color="#ff5874" />
          <pointLight position={[3, -2, -3]} intensity={10} distance={10} color="#717fff" />
          <gridHelper args={[12, 24, "#2c8e9d", "#15364e"]} position={[0, -2.05, 0]} />
          <ImpossibleStructure playing={playing} reducedMotion={reducedMotion} />
          <CameraAngle angle={cameraAngle} />
          <OrbitControls
            makeDefault
            enableDamping
            dampingFactor={0.08}
            minDistance={5}
            maxDistance={13}
            minPolarAngle={0.35}
            maxPolarAngle={2.55}
          />
        </Canvas>
        <div className="ss-exp-reality-caption">A STRUCTURE THAT REFUSES TO RESOLVE</div>
      </div>

      <aside className="ss-exp-controls" aria-label="Break reality controls">
        <div className="ss-exp-control-kicker">PERSPECTIVE STUDY / 03</div>
        <h2>Look twice.</h2>
        <p>Orbit the sculpture, shift the viewing angle, and watch its impossible joins trade places.</p>
        <label className="ss-exp-range">
          <span>CAMERA ELEVATION <output>{cameraAngle}°</output></span>
          <input
            type="range"
            min="-18"
            max="28"
            step="1"
            value={cameraAngle}
            onChange={(event) => setCameraAngle(Number(event.target.value))}
          />
        </label>
        <div className="ss-exp-control-row">
          <button type="button" className="ss-exp-control-button" aria-pressed={playing} onClick={() => setPlaying((current) => !current)}>
            {playing ? "PAUSE SCULPTURE" : "ROTATE SCULPTURE"}
          </button>
          <button type="button" className="ss-exp-control-button" onClick={() => setCameraAngle(8)}>RESET VIEW</button>
        </div>
        <p className="ss-exp-control-note">
          {reducedMotion ? "Reduced motion is enabled; drag the scene to rotate it manually." : "Drag to orbit · scroll to move closer · use the slider to change perspective"}
        </p>
      </aside>
    </div>
  );
}
