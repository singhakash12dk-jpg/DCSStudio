import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { caseStageFragmentShader, caseStageVertexShader } from "./caseStudiesShader.js";

const createFallbackTexture = () => {
  const image = document.createElement("canvas");
  image.width = 16;
  image.height = 9;
  const context = image.getContext("2d");
  context.fillStyle = "#070707";
  context.fillRect(0, 0, image.width, image.height);
  const texture = new THREE.CanvasTexture(image);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
};

function loadTexture(path) {
  return new Promise((resolve) => {
    const loader = new THREE.TextureLoader();
    loader.load(
      path,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = false;
        resolve(texture);
      },
      undefined,
      (error) => {
        console.warn(`Unable to load case study cover "${path}". Showing a neutral fallback.`, error);
        resolve(createFallbackTexture());
      },
    );
  });
}

function CaseStageCanvasContents({
  activeIndex,
  reducedMotion,
  textures,
  fitImages,
  pointerRef,
  pointerInsideRef,
}) {
  const { size } = useThree();
  const materialRef = useRef(null);
  const initialIndexRef = useRef(activeIndex);
  const animationRef = useRef({ active: false, elapsed: 0, targetIndex: activeIndex });
  const previousIndexRef = useRef(activeIndex);
  const currentPointerRef = useRef(new THREE.Vector2(0.5, 0.5));
  const rippleStrengthRef = useRef(0);
  const material = useMemo(() => {
    const activeTexture = textures[initialIndexRef.current];
    const aspect = activeTexture.image.width / activeTexture.image.height || 16 / 9;

    return new THREE.ShaderMaterial({
      uniforms: {
        uFrom: { value: activeTexture },
        uTo: { value: activeTexture },
        uProgress: { value: 0 },
        uAspect: { value: 16 / 9 },
        uFromAspect: { value: aspect },
        uToAspect: { value: aspect },
        uFromContain: { value: fitImages[initialIndexRef.current] },
        uToContain: { value: fitImages[initialIndexRef.current] },
        uTime: { value: 0 },
        uRipple: { value: 0 },
        uReducedMotion: { value: 0 },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      },
      vertexShader: caseStageVertexShader,
      fragmentShader: caseStageFragmentShader,
      depthTest: false,
      depthWrite: false,
    });
  }, [fitImages, textures]);

  useEffect(() => () => material.dispose(), [material]);

  useEffect(() => {
    const uniforms = materialRef.current?.uniforms;
    const previousIndex = previousIndexRef.current;
    if (!uniforms || activeIndex === previousIndex) return;

    const fromIndex = animationRef.current.targetIndex;
    const fromTexture = textures[fromIndex];
    const toTexture = textures[activeIndex];
    uniforms.uFrom.value = fromTexture;
    uniforms.uTo.value = toTexture;
    uniforms.uFromAspect.value = fromTexture.image.width / fromTexture.image.height || 16 / 9;
    uniforms.uToAspect.value = toTexture.image.width / toTexture.image.height || 16 / 9;
    uniforms.uFromContain.value = fitImages[fromIndex];
    uniforms.uToContain.value = fitImages[activeIndex];
    animationRef.current = { active: !reducedMotion, elapsed: 0, targetIndex: activeIndex };

    if (reducedMotion) {
      uniforms.uFrom.value = toTexture;
      uniforms.uFromAspect.value = uniforms.uToAspect.value;
      uniforms.uFromContain.value = uniforms.uToContain.value;
      uniforms.uProgress.value = 0;
    }

    previousIndexRef.current = activeIndex;
  }, [activeIndex, fitImages, reducedMotion, textures]);

  useEffect(() => {
    const uniforms = materialRef.current?.uniforms;
    // Three.js uniforms are intentionally updated imperatively for reduced-motion changes.
    // eslint-disable-next-line react-hooks/immutability
    if (uniforms) uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;
    if (!reducedMotion) return;
    animationRef.current.active = false;
    rippleStrengthRef.current = 0;
    if (uniforms) {
      const target = textures[animationRef.current.targetIndex];
      uniforms.uFrom.value = target;
      uniforms.uTo.value = target;
      uniforms.uFromAspect.value = target.image.width / target.image.height || 16 / 9;
      uniforms.uToAspect.value = uniforms.uFromAspect.value;
      uniforms.uFromContain.value = fitImages[animationRef.current.targetIndex];
      uniforms.uToContain.value = uniforms.uFromContain.value;
      uniforms.uProgress.value = 0;
      uniforms.uRipple.value = 0;
    }
  }, [fitImages, reducedMotion, textures]);

  useFrame(({ clock }, delta) => {
    const uniforms = materialRef.current?.uniforms;
    if (!uniforms) return;

    // The stage shader is driven directly from the render loop to avoid React renders per frame.
    // eslint-disable-next-line react-hooks/immutability
    uniforms.uAspect.value = size.width / Math.max(1, size.height);
    uniforms.uTime.value = reducedMotion ? 0 : clock.getElapsedTime();
    const damping = 1 - Math.exp(-8 * delta);
    currentPointerRef.current.lerp(pointerRef.current, damping);
    uniforms.uPointer.value.copy(currentPointerRef.current);

    const rippleTarget = pointerInsideRef.current && !reducedMotion ? 1 : 0;
    rippleStrengthRef.current += (rippleTarget - rippleStrengthRef.current) * damping;
    uniforms.uRipple.value = rippleStrengthRef.current;

    const transition = animationRef.current;
    if (!transition.active) return;

    transition.elapsed += Math.min(delta, 0.05);
    const progress = Math.min(transition.elapsed / 1.6, 1);
    uniforms.uProgress.value = progress < 0.5
      ? 4 * progress * progress * progress
      : 1 - Math.pow(-2 * progress + 2, 3) / 2;

    if (progress >= 1) {
      const target = textures[transition.targetIndex];
      uniforms.uFrom.value = target;
      uniforms.uTo.value = target;
      uniforms.uFromAspect.value = target.image.width / target.image.height || 16 / 9;
      uniforms.uToAspect.value = uniforms.uFromAspect.value;
      uniforms.uFromContain.value = fitImages[transition.targetIndex];
      uniforms.uToContain.value = uniforms.uFromContain.value;
      uniforms.uProgress.value = 0;
      transition.active = false;
    }
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <primitive ref={materialRef} object={material} attach="material" />
    </mesh>
  );
}

class CaseStageErrorBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error("Case study WebGL stage failed; showing the image fallback.", error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function CaseStage({
  caseStudies,
  activeIndex,
  reducedMotion,
  imageBase,
  getLocationLabel,
}) {
  const [inView, setInView] = useState(
    () => typeof window !== "undefined" && !("IntersectionObserver" in window),
  );
  const [pageVisible, setPageVisible] = useState(
    () => typeof document === "undefined" || !document.hidden,
  );
  const [webglAvailable] = useState(() => {
    if (typeof document === "undefined") return false;
    try {
      return Boolean(document.createElement("canvas").getContext("webgl2"));
    } catch {
      return false;
    }
  });
  const [textures, setTextures] = useState(null);
  const texturesRef = useRef(null);
  const wrapperRef = useRef(null);
  const pointerRef = useRef(new THREE.Vector2(0.5, 0.5));
  const pointerInsideRef = useRef(false);
  const activeCase = caseStudies[activeIndex];
  const coverUrl = activeCase.cover
    ? `${imageBase}${encodeURI(activeCase.cover)}`
    : null;
  const fitImages = useMemo(
    () => caseStudies.map((caseStudy) => (caseStudy.containStageImage ? 1 : 0)),
    [caseStudies],
  );

  useEffect(() => {
    let cancelled = false;
    const paths = caseStudies.map((caseStudy) => caseStudy.cover
      ? `${imageBase}${encodeURI(caseStudy.cover)}`
      : "");

    Promise.all(paths.map((path) => path ? loadTexture(path) : Promise.resolve(createFallbackTexture())))
      .then((loadedTextures) => {
        if (cancelled) {
          loadedTextures.forEach((texture) => texture.dispose());
          return;
        }
        texturesRef.current = loadedTextures;
        setTextures(loadedTextures);
      });

    return () => {
      cancelled = true;
      texturesRef.current?.forEach((texture) => texture.dispose());
      texturesRef.current = null;
    };
  }, [caseStudies, imageBase]);

  useEffect(() => {
    const handleVisibilityChange = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return undefined;
    if (!("IntersectionObserver" in window)) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.01 },
    );
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, []);

  const handlePointerMove = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerRef.current.set(
      Math.min(1, Math.max(0, (event.clientX - bounds.left) / Math.max(1, bounds.width))),
      1 - Math.min(1, Math.max(0, (event.clientY - bounds.top) / Math.max(1, bounds.height))),
    );
  };

  const fallbackImage = coverUrl || "";
  const fallback = (
    <img
      className={`case-stage-fallback${activeCase.containStageImage ? " case-stage-fallback--contain" : ""}`}
      src={fallbackImage}
      alt={`${activeCase.title}, ${getLocationLabel(activeCase)}`}
      onError={(event) => {
        event.currentTarget.removeAttribute("src");
        event.currentTarget.classList.add("case-stage-fallback--empty");
      }}
    />
  );

  return (
    <div
      className="case-stage-shell"
      ref={wrapperRef}
      onPointerEnter={() => { pointerInsideRef.current = true; }}
      onPointerLeave={() => { pointerInsideRef.current = false; }}
      onPointerMove={handlePointerMove}
    >
      {webglAvailable && textures ? (
        <CaseStageErrorBoundary fallback={fallback}>
          <div className="case-stage-canvas" aria-hidden="true">
            <Canvas
              camera={{ position: [0, 0, 1], fov: 50, near: 0.1, far: 10 }}
              dpr={[1, 1.5]}
              frameloop={inView && pageVisible ? "always" : "never"}
              gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
            >
              <CaseStageCanvasContents
                activeIndex={activeIndex}
                reducedMotion={reducedMotion}
                textures={textures}
                fitImages={fitImages}
                pointerRef={pointerRef}
                pointerInsideRef={pointerInsideRef}
              />
            </Canvas>
          </div>
        </CaseStageErrorBoundary>
      ) : (
        fallback
      )}
      <div className="case-stage-scrim" aria-hidden="true" />
      <div className="case-stage-title" key={activeCase.id} aria-live="polite">
        <h3>{activeCase.title}</h3>
        <p>{getLocationLabel(activeCase)}</p>
      </div>
    </div>
  );
}
