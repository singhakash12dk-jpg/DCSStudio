import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import "./secretStudioExperiments.css";
import "./secretStudioLab.css";
import "./secretStudioRetro.css";

const ProjectionStudio = lazy(() => import("./FunZone.jsx"));
const LightPlayground = lazy(() => import("./SecretStudioLight.jsx"));
const BreakReality = lazy(() => import("./SecretStudioReality.jsx"));
const RandomCreation = lazy(() => import("./SecretStudioRandom.jsx"));
const IdeaGenerator = lazy(() => import("./SecretStudioIdea.jsx"));

const EXPERIMENT_COMPONENTS = {
  light: LightPlayground,
  reality: BreakReality,
  random: RandomCreation,
  idea: IdeaGenerator,
};

const EXPERIMENTS = [
  {
    id: "projection",
    number: "01",
    title: "Make your own projection",
    label: "PROJECTION MAPPING",
    description: "Turn a building into a living canvas. Shape light across real architectural surfaces.",
    status: "LIVE",
  },
  {
    id: "light",
    number: "02",
    title: "Light playground",
    label: "PARTICLE STUDY",
    description: "Reach into a field of light, draw a trail, and send a pulse through the dark.",
    status: "LIVE",
  },
  {
    id: "reality",
    number: "03",
    title: "Break reality",
    label: "PERSPECTIVE STUDY",
    description: "Find the impossible structure hiding inside a familiar point of view.",
    status: "LIVE",
  },
  {
    id: "random",
    number: "04",
    title: "Random creation machine",
    label: "GENERATIVE ART",
    description: "Let a new shape, material, and atmosphere emerge from a single seed.",
    status: "LIVE",
  },
  {
    id: "idea",
    number: "05",
    title: "Your idea, our magic",
    label: "CONCEPT GENERATOR",
    description: "Combine a venue, a mood, and a moment into a projection concept of your own.",
    status: "LIVE",
  },
];

function ParticleField({ count }) {
  const pointsRef = useRef(null);
  const positions = useMemo(() => {
    const values = new Float32Array(count * 3);
    let seed = count * 7919 + 17;
    const nextRandom = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < count; i += 1) {
      values[i * 3] = (nextRandom() - 0.5) * 13;
      values[i * 3 + 1] = (nextRandom() - 0.5) * 8;
      values[i * 3 + 2] = (nextRandom() - 0.5) * 5 - 2;
    }
    return values;
  }, [count]);

  useFrame((_, delta) => {
    if (pointsRef.current) pointsRef.current.rotation.y += delta * 0.012;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#61f2dc"
        size={0.018}
        transparent
        opacity={0.58}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function PortalSculpture({ reducedMotion }) {
  const sculptureRef = useRef(null);

  useFrame((state, delta) => {
    const sculpture = sculptureRef.current;
    if (!sculpture || reducedMotion) return;
    sculpture.rotation.y += delta * 0.12;
    sculpture.rotation.x += (state.pointer.y * 0.12 - sculpture.rotation.x) * delta * 0.45;
    sculpture.position.y = Math.sin(state.clock.elapsedTime * 0.34) * 0.11;
  });

  return (
    <group ref={sculptureRef} position={[2.65, 0.1, 0]}>
      <mesh>
        <icosahedronGeometry args={[1.35, 1]} />
        <meshPhysicalMaterial
          color="#102b43"
          metalness={0.84}
          roughness={0.23}
          clearcoat={0.8}
          clearcoatRoughness={0.22}
          emissive="#147b83"
          emissiveIntensity={0.48}
          flatShading
        />
      </mesh>
      <mesh scale={1.42}>
        <icosahedronGeometry args={[1, 1]} />
        <meshBasicMaterial color="#ff6f85" wireframe transparent opacity={0.68} />
      </mesh>
      <mesh rotation={[0.6, 0.25, 0.2]}>
        <torusGeometry args={[1.84, 0.009, 8, 160]} />
        <meshBasicMaterial color="#d9f36a" transparent opacity={0.82} />
      </mesh>
      <mesh rotation={[1.08, -0.5, 0.4]}>
        <torusGeometry args={[2.05, 0.006, 8, 160]} />
        <meshBasicMaterial color="#70dfff" transparent opacity={0.38} />
      </mesh>
      <mesh position={[0, 0, 1.65]}>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshBasicMaterial color="#fff2c9" />
      </mesh>
      <mesh position={[-1.76, 0.18, 0]} rotation={[0, 0, -0.2]}>
        <boxGeometry args={[0.82, 0.52, 0.035]} />
        <meshBasicMaterial color="#57d8d2" wireframe transparent opacity={0.54} />
      </mesh>
      <mesh position={[1.76, -0.18, 0]} rotation={[0, 0, 0.2]}>
        <boxGeometry args={[0.82, 0.52, 0.035]} />
        <meshBasicMaterial color="#ff7087" wireframe transparent opacity={0.54} />
      </mesh>
    </group>
  );
}

function LabScene({ isMobile, reducedMotion, isVisible }) {
  return (
    <Canvas
      className="ss-lab-canvas"
      camera={{ position: [0, 0, 9], fov: 42 }}
      dpr={isMobile ? [1, 1.2] : [1, 1.65]}
      frameloop={isVisible && !reducedMotion ? "always" : "never"}
      gl={{ alpha: true, antialias: !isMobile, powerPreference: "low-power" }}
      fallback={<div className="ss-lab-webgl-fallback" aria-hidden="true"><span /></div>}
      aria-hidden="true"
    >
      <ambientLight intensity={0.76} />
      <pointLight position={[3, 3, 5]} color="#56eddb" intensity={18} distance={12} />
      <pointLight position={[-4, -2, 1]} color="#ff637e" intensity={10} distance={11} />
      <ParticleField count={isMobile ? 520 : 1350} />
      <PortalSculpture reducedMotion={reducedMotion} />
    </Canvas>
  );
}

function createAmbientSound() {
  const AudioContextConstructor = window.AudioContext;
  if (!AudioContextConstructor) throw new Error("Web Audio is not supported in this browser.");

  const context = new AudioContextConstructor();
  const master = context.createGain();
  const filter = context.createBiquadFilter();
  const lowTone = context.createOscillator();
  const highTone = context.createOscillator();

  master.gain.value = 0.009;
  filter.type = "lowpass";
  filter.frequency.value = 420;
  lowTone.type = "square";
  lowTone.frequency.value = 55;
  highTone.type = "triangle";
  highTone.frequency.value = 164.8;
  highTone.detune.value = -7;

  lowTone.connect(filter);
  highTone.connect(filter);
  filter.connect(master);
  master.connect(context.destination);
  lowTone.start();
  highTone.start();

  return { context, lowTone, highTone, filter, master };
}

export default function SecretStudioLab({ lenisRef, onClose, initialExperimentId = null }) {
  const [selectedId, setSelectedId] = useState(initialExperimentId || "projection");
  const [projectionOpen, setProjectionOpen] = useState(initialExperimentId === "projection");
  const [activeExperimentId, setActiveExperimentId] = useState(
    initialExperimentId && initialExperimentId !== "projection" ? initialExperimentId : null,
  );
  const [isMobile, setIsMobile] = useState(() => window.matchMedia("(max-width: 700px)").matches);
  const [isVisible, setIsVisible] = useState(() => !document.hidden);
  const [reducedMotion, setReducedMotion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [soundOn, setSoundOn] = useState(false);
  const [soundMessage, setSoundMessage] = useState("");
  const labRef = useRef(null);
  const soundRef = useRef(null);
  const selectedExperiment = EXPERIMENTS.find((experiment) => experiment.id === selectedId);

  useEffect(() => {
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const lenis = lenisRef?.current;
    const lenisWasStopped = Boolean(lenis?.isStopped);

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    lenis?.stop();

    const mobileQuery = window.matchMedia("(max-width: 700px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMobile = () => setIsMobile(mobileQuery.matches);
    const updateMotion = () => setReducedMotion(motionQuery.matches);
    const updateVisibility = () => {
      const visible = !document.hidden;
      setIsVisible(visible);
      const audioContext = soundRef.current?.context;
      if (audioContext) {
        const transition = visible ? audioContext.resume() : audioContext.suspend();
        transition.catch((error) => {
          console.error("Secret Studio ambient sound visibility sync failed.", error);
          setSoundMessage("Ambient sound playback was interrupted.");
        });
      }
    };

    mobileQuery.addEventListener("change", updateMobile);
    motionQuery.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);

    const focusFrame = window.requestAnimationFrame(() => {
      labRef.current?.querySelector(".ss-lab-experiment[aria-pressed='true']")?.focus();
    });

    return () => {
      window.cancelAnimationFrame(focusFrame);
      mobileQuery.removeEventListener("change", updateMobile);
      motionQuery.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      if (lenis && !lenisWasStopped) lenis.start();
      if (soundRef.current) {
        const sound = soundRef.current;
        soundRef.current = null;
        sound.lowTone.stop();
        sound.highTone.stop();
        sound.context.close().catch((error) => {
          console.error("Secret Studio ambient sound cleanup failed.", error);
        });
      }
    };
  }, [lenisRef]);

  useEffect(() => {
    window.requestAnimationFrame(() => {
      const selector = activeExperimentId ? ".ss-exp-back" : ".ss-lab-experiment[aria-pressed='true']";
      labRef.current?.querySelector(selector)?.focus();
    });
  }, [activeExperimentId, projectionOpen]);

  const toggleSound = useCallback(async () => {
    if (soundRef.current) {
      const sound = soundRef.current;
      soundRef.current = null;
      sound.lowTone.stop();
      sound.highTone.stop();
      setSoundOn(false);
      try {
        await sound.context.close();
        setSoundMessage("Ambient sound off.");
      } catch (error) {
        console.error("Secret Studio ambient sound could not be stopped.", error);
        setSoundMessage("Ambient sound could not be stopped cleanly.");
      }
      return;
    }

    let sound;
    try {
      sound = createAmbientSound();
      soundRef.current = sound;
      await sound.context.resume();
      setSoundOn(true);
      setSoundMessage("Ambient sound on.");
    } catch (error) {
      console.error("Secret Studio ambient sound could not be started.", error);
      if (sound) {
        sound.lowTone.stop();
        sound.highTone.stop();
        try {
          await sound.context.close();
        } catch (closeError) {
          console.error("Secret Studio ambient sound cleanup failed.", closeError);
        }
        soundRef.current = null;
      }
      setSoundOn(false);
      setSoundMessage("Ambient sound is unavailable in this browser.");
    }
  }, []);

  const handleKeyDown = useCallback((event) => {
    if (event.key === "Escape" && !projectionOpen && activeExperimentId) {
      event.preventDefault();
      setActiveExperimentId(null);
      return;
    }
    if (event.key === "Escape" && !projectionOpen) {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key !== "Tab" || projectionOpen || !labRef.current) return;

    const focusable = labRef.current.querySelectorAll(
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
  }, [activeExperimentId, onClose, projectionOpen]);

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const launchSelected = () => {
    const enter = () => {
      if (selectedId === "projection") setProjectionOpen(true);
      else setActiveExperimentId(selectedId);
    };
    if (reducedMotion) {
      enter();
      return;
    }
    gsap.to(labRef.current, {
      scale: 0.985,
      autoAlpha: 0,
      duration: 0.32,
      ease: "power2.inOut",
      onComplete: enter,
    });
  };

  if (projectionOpen) {
    return (
      <Suspense
        fallback={
          <div className="secret-studio-loading" role="status" aria-live="polite">
            <span className="secret-studio-loading-orbit" aria-hidden="true" />
            <p>Calibrating the projection stage</p>
          </div>
        }
      >
        <ProjectionStudio
          lenisRef={lenisRef}
          open={projectionOpen}
          onOpenChange={setProjectionOpen}
          isVisible={isVisible}
          reducedMotion={reducedMotion}
        />
      </Suspense>
    );
  }

  const ActiveExperiment = activeExperimentId
    ? EXPERIMENT_COMPONENTS[activeExperimentId]
    : null;
  const activeExperiment = EXPERIMENTS.find((experiment) => experiment.id === activeExperimentId);

  if (ActiveExperiment && activeExperiment) {
    return (
      <div
        ref={labRef}
        className="ss-exp-screen"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ss-exp-heading"
      >
        <header className="ss-exp-header">
          <button type="button" className="ss-exp-back" onClick={() => setActiveExperimentId(null)}>
            <span aria-hidden="true">←</span> BACK TO LAB
          </button>
          <div className="ss-exp-title">
            <span>{activeExperiment.number} / {activeExperiment.label}</span>
            <h1 id="ss-exp-heading">{activeExperiment.title}</h1>
          </div>
          <div className="ss-exp-header-actions">
            <button type="button" className="ss-lab-sound" onClick={toggleSound} aria-pressed={soundOn}>
              <span className={`ss-lab-sound-icon${soundOn ? " is-playing" : ""}`} aria-hidden="true"><i /><i /><i /></span>
              SOUND {soundOn ? "ON" : "OFF"}
            </button>
            <button type="button" className="ss-lab-exit" onClick={onClose}>
              <span>EXIT</span><span aria-hidden="true">×</span>
            </button>
          </div>
        </header>
        <Suspense
          fallback={
            <div className="secret-studio-loading" role="status" aria-live="polite">
              <span className="secret-studio-loading-orbit" aria-hidden="true" />
              <p>Loading experiment {activeExperiment.number}</p>
            </div>
          }
        >
          <ActiveExperiment
            lenisRef={lenisRef}
            onBack={() => setActiveExperimentId(null)}
            onClose={onClose}
            reducedMotion={reducedMotion}
            isVisible={isVisible}
          />
        </Suspense>
      </div>
    );
  }

  return (
    <main
      ref={labRef}
      className="ss-lab"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ss-lab-heading"
    >
      <div className="ss-lab-atmosphere" aria-hidden="true" />
      <div className="ss-lab-grid" aria-hidden="true" />
      <div className="ss-lab-visual" aria-hidden="true">
        <LabScene isMobile={isMobile} reducedMotion={reducedMotion} isVisible={isVisible} />
      </div>

      <header className="ss-lab-header">
        <div className="ss-lab-wordmark">
          <span className="ss-lab-mark" aria-hidden="true">D/C</span>
          <span><strong>D/C SIGNAL OFFICE</strong><small>DREAMCATCHERS / TRANSMISSION 001</small></span>
        </div>
        <div className="ss-lab-header-actions">
          <button type="button" className="ss-lab-sound" onClick={toggleSound} aria-pressed={soundOn}>
            <span className={`ss-lab-sound-icon${soundOn ? " is-playing" : ""}`} aria-hidden="true"><i /><i /><i /></span>
            SOUND {soundOn ? "ON" : "OFF"}
          </button>
          <button type="button" className="ss-lab-exit" onClick={onClose}>
            <span>BACK TO WEBSITE</span><span aria-hidden="true">×</span>
          </button>
        </div>
      </header>

      <div className="ss-lab-main">
        <section className="ss-lab-intro" aria-labelledby="ss-lab-heading">
          <p className="ss-lab-kicker"><span /> D/C LAB <span className="ss-lab-kicker-divider">/</span> SIGNAL 001</p>
          <h1 id="ss-lab-heading">Welcome to<br /><em>the unknown.</em></h1>
          <p className="ss-lab-description">Explore. Experiment. Create something impossible.</p>
          <div className="ss-lab-status"><span className="ss-lab-status-dot" /> FIVE EXPERIMENTS <span>·</span> ONE FREQUENCY</div>
        </section>

        <section className="ss-lab-console" aria-label="Choose an experiment">
          <div className="ss-lab-console-heading">
            <span>SELECT A TEST SIGNAL</span>
            <span className="ss-lab-console-index">01 — 05</span>
          </div>
          <div className="ss-lab-experiments">
            {EXPERIMENTS.map((experiment) => {
              const isSelected = selectedId === experiment.id;
              return (
                <button
                  type="button"
                  key={experiment.id}
                  className={`ss-lab-experiment${isSelected ? " is-selected" : ""}`}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(experiment.id)}
                >
                  <span className="ss-lab-experiment-number">{experiment.number}</span>
                  <span className="ss-lab-experiment-content">
                    <span className="ss-lab-experiment-label">{experiment.label}</span>
                    <strong>{experiment.title}</strong>
                  </span>
                  <span className="ss-lab-experiment-status is-live">
                    <i aria-hidden="true" />
                    {experiment.status}
                  </span>
                  <span className="ss-lab-experiment-arrow" aria-hidden="true">↗</span>
                </button>
              );
            })}
          </div>
          <div className="ss-lab-selected">
            <p aria-live="polite">{selectedExperiment.description}</p>
            <button type="button" className="ss-lab-launch" onClick={launchSelected}>
              <span>OPEN {selectedExperiment.title.toUpperCase()}</span><span aria-hidden="true">↗</span>
            </button>
          </div>
        </section>
      </div>

      <footer className="ss-lab-footer">
        <span>D/C SIGNAL OFFICE <i>—</i> NO. 001</span>
        <span>THE FUTURE IS A MOVING TARGET <b>✳</b></span>
      </footer>
      <span className="ss-lab-sr-only" role="status" aria-live="polite">{soundMessage}</span>
    </main>
  );
}
