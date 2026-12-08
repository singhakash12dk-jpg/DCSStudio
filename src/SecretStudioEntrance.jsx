import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import "./secretStudio.css";
import "./secretStudioPortalRetro.css";

const SecretStudioLab = lazy(() => import("./SecretStudioLab.jsx"));

const DEPTH = 18.2;
const A = 0.8;
const B = 0.8;
const GATES = [
  {
    d: 0.2,
    name: "Welcome",
    kicker: "D/C LAB / SIGNAL 001",
    title: "Welcome to the unknown.",
    text: "Explore. Experiment. Create something impossible.",
    big: true,
  },
  {
    d: 3.2,
    name: "Projection",
    kicker: "PROJECTION MAPPING",
    title: "Make your own projection",
    text: "Turn a building into a living canvas. Shape light across real architectural surfaces.",
    experimentId: "projection",
    action: "Open projection studio",
  },
  {
    d: 6.2,
    name: "Light",
    kicker: "PARTICLE STUDY",
    title: "Light playground",
    text: "Reach into a field of light, draw a trail, and send a pulse through the dark.",
    experimentId: "light",
    action: "Open light playground",
  },
  {
    d: 9.2,
    name: "Reality",
    kicker: "PERSPECTIVE STUDY",
    title: "Break reality",
    text: "Find the impossible structure hiding inside a familiar point of view.",
    experimentId: "reality",
    action: "Open perspective study",
  },
  {
    d: 12.2,
    name: "Generative art",
    kicker: "GENERATIVE ART",
    title: "Random creation machine",
    text: "Let a new shape, material, and atmosphere emerge from a single seed.",
    experimentId: "random",
    action: "Open creation machine",
  },
  {
    d: 15.2,
    name: "Concept generator",
    kicker: "CONCEPT GENERATOR",
    title: "Your idea, our magic",
    text: "Combine a venue, a mood, and a moment into a projection concept of your own.",
    experimentId: "idea",
    action: "Generate an idea",
  },
  {
    d: 18.2,
    name: "Contact",
    kicker: "GET IN TOUCH",
    title: "Let's Create Something Unreal",
    text: "Direct project enquiries, technical feasibility consultations, and studio visits in Noida",
    mail: "dreamcatcherstudios19@gmail.com",
    last: true,
  },
];

const randomAt = (index) => {
  const value = Math.sin(index * 12.9898) * 43758.5453;
  return value - Math.floor(value);
};

const organicRadius = (index) => {
  const values = [0, 1, 2, 3].map(
    (offset) => `${(46 + randomAt(index * 4 + offset) * 9).toFixed(1)}%`,
  );
  return `${values.join(" ")} / 57% 57% 43% 43%`;
};

const gatePresence = (relativeDepth, isLast) => {
  if (relativeDepth > 1.4) return 0;
  if (relativeDepth > 0.4) return 1.4 - relativeDepth;
  if (relativeDepth >= -0.05 || (isLast && relativeDepth < 0)) return 1;
  if (relativeDepth > -0.5) return 1 - (-0.05 - relativeDepth) / 0.45;
  return 0;
};

const EYE_PATH =
  "M 0 250 C 155 75 330 0 500 0 C 670 0 845 75 1000 250 C 845 425 670 500 500 500 C 330 500 155 425 0 250 Z";
const EYE_RAY_COLORS = ["#54ead4", "#54ead4", "#f46b91", "#d9a64e", "#54ead4"];
const EYE_RAYS = Array.from({ length: 110 }, (_, index) => {
  const angle = (index / 110) * Math.PI * 2;
  const innerRadius = 101 + ((index * 7) % 18);
  const outerRadius = 151 + ((index * 13) % 27);
  return {
    x1: 500 + Math.cos(angle) * innerRadius,
    y1: 250 + Math.sin(angle) * innerRadius,
    x2: 500 + Math.cos(angle) * outerRadius,
    y2: 250 + Math.sin(angle) * outerRadius,
    color: EYE_RAY_COLORS[index % EYE_RAY_COLORS.length],
  };
});

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export default function SecretStudioEntrance({ lenisRef }) {
  const [phase, setPhase] = useState("closed");
  const [activeExperimentId, setActiveExperimentId] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [isEnterTarget, setIsEnterTarget] = useState(false);
  const overlayRef = useRef(null);
  const teaserShellRef = useRef(null);
  const eyeStageRef = useRef(null);
  const irisGroupRef = useRef(null);
  const eyePupilRef = useRef(null);
  const eyeGlintRef = useRef(null);
  const upperLidRef = useRef(null);
  const lowerLidRef = useRef(null);
  const eyeCounterRef = useRef(null);
  const copyRef = useRef(null);
  const scrollerRef = useRef(null);
  const closeRef = useRef(null);
  const enterButtonRef = useRef(null);
  const orbRef = useRef(null);
  const animationRef = useRef(null);
  const enteringRef = useRef(false);
  const returnToTeaserRef = useRef(false);
  const focusEnterAfterReturnRef = useRef(false);
  const eyeTargetRef = useRef({ x: 0, y: 0 });
  const eyeAnimateRef = useRef(null);
  const eyeAttentionRef = useRef(false);
  const enterHoverRef = useRef(false);
  const enterFocusRef = useRef(false);
  const activeExperimentRef = useRef(null);
  const returnFocusRef = useRef(false);
  const activeTriggerRef = useRef(null);
  const ringEls = useRef([]);
  const gateEls = useRef([]);
  const dotEls = useRef([]);
  const depthRef = useRef(null);
  const hintRef = useRef(null);
  const gates = useMemo(() => GATES, []);
  const rings = useMemo(() => {
    const list = [];
    let index = 0;
    for (let depth = 0.55; depth < DEPTH + 3; depth += 0.3) {
      list.push({ d: depth, kind: "tunnel", radius: organicRadius(index++) });
    }
    gates.forEach((gate, gateIndex) => {
      list.push({ d: gate.d, kind: "teal", radius: organicRadius(100 + gateIndex) });
      list.push({ d: gate.d + 0.15, kind: "pink", radius: organicRadius(200 + gateIndex) });
    });
    return list;
  }, [gates]);
  const isOpen = phase !== "closed";

  const closePortal = useCallback(() => {
    returnFocusRef.current = true;
    enteringRef.current = false;
    animationRef.current?.kill();
    setActiveExperimentId(null);
    setPhase("closed");
  }, []);

  const openPortal = (event) => {
    returnFocusRef.current = false;
    returnToTeaserRef.current = false;
    focusEnterAfterReturnRef.current = false;
    eyeTargetRef.current = { x: 0, y: 0 };
    eyeAttentionRef.current = false;
    enterHoverRef.current = false;
    enterFocusRef.current = false;
    setIsEnterTarget(false);
    setPhase("teaser");
    orbRef.current = event.currentTarget;
  };

  const updateEyeAttention = () => {
    const active = enterHoverRef.current || enterFocusRef.current;
    eyeAttentionRef.current = active;
    setIsEnterTarget(active);
    if (active && eyeStageRef.current && enterButtonRef.current) {
      const eye = eyeStageRef.current.getBoundingClientRect();
      const button = enterButtonRef.current.getBoundingClientRect();
      eyeTargetRef.current = {
        x: clamp(
          ((button.left + button.width / 2 - (eye.left + eye.width / 2)) / (eye.width / 2)) * 42,
          -42,
          42,
        ),
        y: clamp(
          ((button.top + button.height / 2 - (eye.top + eye.height / 2)) / (eye.height / 2)) * 24,
          -24,
          24,
        ),
      };
    } else if (!active) {
      eyeTargetRef.current = { x: 0, y: 0 };
    }
    eyeAnimateRef.current?.();
  };

  const enterStudio = () => {
    if (enteringRef.current) return;
    animationRef.current?.kill();
    returnToTeaserRef.current = false;
    focusEnterAfterReturnRef.current = false;
    enteringRef.current = true;
    setPhase("entering");
    const eyeStage = eyeStageRef.current;
    const pupil = eyePupilRef.current;
    if (reducedMotion || !eyeStage || !pupil) {
      enteringRef.current = false;
      setPhase("tunnel");
      return;
    }
    const stageBounds = eyeStage.getBoundingClientRect();
    const pupilBounds = pupil.getBoundingClientRect();
    const pupilX = pupilBounds.left + pupilBounds.width / 2;
    const pupilY = pupilBounds.top + pupilBounds.height / 2;
    const targetScale =
      Math.max(
        window.innerWidth / Math.max(pupilBounds.width, 1),
        window.innerHeight / Math.max(pupilBounds.height, 1),
      ) * 1.12;
    gsap.set(eyeStage, {
      transformOrigin: `${pupilX - stageBounds.left}px ${pupilY - stageBounds.top}px`,
      force3D: true,
    });
    animationRef.current = gsap.timeline({
      onComplete: () => {
        enteringRef.current = false;
        setPhase("tunnel");
      },
    });
    animationRef.current
      .to(eyeStage, {
        x: window.innerWidth / 2 - pupilX,
        y: window.innerHeight / 2 - pupilY,
        scale: targetScale,
        duration: 1.35,
        ease: "power2.inOut",
        force3D: true,
      })
      .to(
        copyRef.current,
        {
          x: -Math.max(window.innerWidth * 0.6, 520),
          autoAlpha: 0,
          filter: "blur(12px)",
          duration: 0.55,
          ease: "power2.in",
        },
        0,
      );
  };

  const closeExperiment = useCallback(() => {
    setActiveExperimentId(null);
    window.requestAnimationFrame(() => activeTriggerRef.current?.focus());
  }, []);

  const openExperiment = (experimentId) => {
    activeTriggerRef.current = document.activeElement;
    setActiveExperimentId(experimentId);
  };

  useEffect(() => {
    if (phase !== "teaser") return undefined;
    const returningToTeaser = returnToTeaserRef.current;
    returnToTeaserRef.current = false;
    gsap.set(eyeStageRef.current, { clearProps: "transform" });
    if (reducedMotion) {
      gsap.set(overlayRef.current, { autoAlpha: 1 });
      gsap.set(eyeStageRef.current, { autoAlpha: 1, scale: 1, rotateY: 0 });
      gsap.set(copyRef.current, { autoAlpha: 1, y: 0, filter: "none" });
      return undefined;
    }
    if (returningToTeaser) {
      gsap.set(overlayRef.current, { autoAlpha: 1 });
      gsap.set(teaserShellRef.current, { clearProps: "opacity,visibility,transform" });
      gsap.set(eyeStageRef.current, { autoAlpha: 1, scale: 1, rotateY: 0 });
      gsap.set(copyRef.current, { autoAlpha: 1, y: 0, filter: "none" });
      return undefined;
    }
    const timeline = gsap.timeline();
    animationRef.current = timeline;
    timeline
      .set(overlayRef.current, { autoAlpha: 0 })
      .set(eyeStageRef.current, { autoAlpha: 0, scale: 0.78, rotateY: -16 })
      .set(copyRef.current, { autoAlpha: 0, y: 20 })
      .to(overlayRef.current, { autoAlpha: 1, duration: 0.35, ease: "none" })
      .to(
        eyeStageRef.current,
        { autoAlpha: 1, scale: 1, rotateY: 0, duration: 1.1, ease: "power3.out" },
        0.1,
      )
      .to(copyRef.current, { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out" }, 0.35);
    return () => timeline.kill();
  }, [phase, reducedMotion]);

  useEffect(() => {
    if (phase !== "teaser") return undefined;
    let frame = 0;
    let blinkStartedAt = null;
    let eyeContactStartedAt = null;
    let displayedSeconds = -1;
    let blinkTimer = 0;
    let idleTimer = 0;
    const currentGaze = { x: 0, y: 0 };

    const setBlink = (amount) => {
      upperLidRef.current?.setAttribute("height", `${250 * amount}`);
      lowerLidRef.current?.setAttribute("y", `${500 - 250 * amount}`);
      lowerLidRef.current?.setAttribute("height", `${250 * amount}`);
    };

    const animate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    eyeAnimateRef.current = animate;

    const update = (now) => {
      frame = 0;
      const target = eyeTargetRef.current;
      const easing = reducedMotion ? 1 : 0.16;
      currentGaze.x += (target.x - currentGaze.x) * easing;
      currentGaze.y += (target.y - currentGaze.y) * easing;

      irisGroupRef.current?.setAttribute(
        "transform",
        `translate(${currentGaze.x.toFixed(2)} ${currentGaze.y.toFixed(2)})`,
      );
      eyeGlintRef.current?.setAttribute(
        "transform",
        `translate(${(currentGaze.x * 0.12).toFixed(2)} ${(currentGaze.y * 0.12).toFixed(2)})`,
      );

      if (blinkStartedAt !== null) {
        const progress = (now - blinkStartedAt) / 240;
        if (progress >= 1) {
          blinkStartedAt = null;
          setBlink(0);
        } else {
          setBlink(progress < 0.5 ? progress * 2 : (1 - progress) * 2);
        }
      }

      if (eyeContactStartedAt !== null && eyeCounterRef.current) {
        const seconds = Math.floor((now - eyeContactStartedAt) / 1000);
        if (seconds !== displayedSeconds) {
          displayedSeconds = seconds;
          eyeCounterRef.current.textContent = `Eye contact · ${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
        }
      }

      const gazeSettling =
        Math.abs(target.x - currentGaze.x) > 0.08 ||
        Math.abs(target.y - currentGaze.y) > 0.08;
      if (gazeSettling || blinkStartedAt !== null || eyeContactStartedAt !== null) animate();
    };

    const scheduleBlink = () => {
      if (reducedMotion) return;
      blinkTimer = window.setTimeout(() => {
        blinkStartedAt = performance.now();
        animate();
        scheduleBlink();
      }, 2500 + Math.random() * 3500);
    };

    const scheduleIdleGlance = () => {
      window.clearTimeout(idleTimer);
      if (reducedMotion) return;
      idleTimer = window.setTimeout(() => {
        if (!eyeAttentionRef.current) {
          eyeTargetRef.current = {
            x: (Math.random() - 0.5) * 64,
            y: (Math.random() - 0.5) * 36,
          };
          animate();
        }
        scheduleIdleGlance();
      }, 3000);
    };

    const onPointerMove = (event) => {
      const eye = eyeStageRef.current?.getBoundingClientRect();
      if (!eye?.width || !eye.height) return;

      if (!eyeAttentionRef.current) {
        eyeTargetRef.current = {
          x: clamp(((event.clientX - (eye.left + eye.width / 2)) / (eye.width / 2)) * 42, -42, 42),
          y: clamp(((event.clientY - (eye.top + eye.height / 2)) / (eye.height / 2)) * 24, -24, 24),
        };
      }

      const isOverEye =
        event.clientX >= eye.left &&
        event.clientX <= eye.right &&
        event.clientY >= eye.top &&
        event.clientY <= eye.bottom;
      if (isOverEye && eyeContactStartedAt === null) {
        eyeContactStartedAt = performance.now();
        displayedSeconds = -1;
        animate();
      } else if (!isOverEye && eyeContactStartedAt !== null) {
        eyeContactStartedAt = null;
        displayedSeconds = -1;
        if (eyeCounterRef.current) eyeCounterRef.current.textContent = "Eye contact · 00:00";
      }

      scheduleIdleGlance();
      animate();
    };

    scheduleBlink();
    scheduleIdleGlance();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (frame) window.cancelAnimationFrame(frame);
      window.clearTimeout(blinkTimer);
      window.clearTimeout(idleTimer);
      eyeAnimateRef.current = null;
    };
  }, [phase, reducedMotion]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(query.matches);
    query.addEventListener("change", updateMotion);
    return () => query.removeEventListener("change", updateMotion);
  }, []);

  useEffect(() => {
    if (phase !== "teaser" || !focusEnterAfterReturnRef.current) return undefined;
    focusEnterAfterReturnRef.current = false;
    const frame = window.requestAnimationFrame(() => enterButtonRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [phase]);

  useEffect(() => {
    activeExperimentRef.current = activeExperimentId;
  }, [activeExperimentId]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const lenis = lenisRef?.current;
    const lenisWasStopped = Boolean(lenis?.isStopped);

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    lenis?.stop();

    const focusFrame = window.requestAnimationFrame(() => closeRef.current?.focus());
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !enteringRef.current && !activeExperimentRef.current) {
        event.preventDefault();
        closePortal();
        return;
      }

      if (
        event.key !== "Tab" ||
        activeExperimentRef.current ||
        !overlayRef.current
      ) {
        return;
      }
      const focusable = overlayRef.current.querySelectorAll(
        'button:not(:disabled):not([tabindex="-1"]), a[href]:not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])',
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
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      if (lenis && !lenisWasStopped) lenis.start();
      if (returnFocusRef.current) {
        window.requestAnimationFrame(() => orbRef.current?.focus());
      }
    };
  }, [isOpen, closePortal, lenisRef]);

  useLayoutEffect(() => {
    if (phase !== "tunnel" || activeExperimentId) return undefined;
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;
    scroller.focus({ preventScroll: true });

    let raf = 0;
    let depth = 0;
    let lastScrollTop = scroller.scrollTop;
    let returningToTeaser = false;
    let lastTouchY = null;
    let targetX = 0;
    let targetY = 0;
    let parallaxX = 0;
    let parallaxY = 0;

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(draw);
    };

    const draw = () => {
      raf = 0;
      parallaxX += (targetX - parallaxX) * 0.08;
      parallaxY += (targetY - parallaxY) * 0.08;

      rings.forEach((ring, index) => {
        const element = ringEls.current[index];
        if (!element) return;
        const relativeDepth = ring.d - depth;
        if (relativeDepth < -0.65 || relativeDepth > 11) {
          if (ring.visible) {
            element.style.opacity = "0";
            ring.visible = false;
          }
          return;
        }

        const scale = A / (relativeDepth + B);
        const opacity =
          Math.min(1, (11 - relativeDepth) / 3) *
          (scale > 1.6 ? Math.max(0, 1 - (scale - 1.6) / 2.4) : 1);
        const parallaxStrength = 1 - Math.min(scale, 1);
        ring.visible = true;
        element.style.opacity = opacity.toFixed(3);
        element.style.transform =
          `translate(-50%, -50%) translate(${(parallaxX * 120 * parallaxStrength).toFixed(1)}px, ` +
          `${(parallaxY * 90 * parallaxStrength).toFixed(1)}px) scale(${scale.toFixed(4)})`;
      });

      gates.forEach((gate, index) => {
        const element = gateEls.current[index];
        if (!element) return;
        const relativeDepth = gate.d - depth;
        const opacity = gatePresence(relativeDepth, gate.last);
        const scale =
          relativeDepth >= 0
            ? 0.9 + 0.1 * (1 - Math.min(1, relativeDepth))
            : 1 + -relativeDepth * 1.4;
        element.style.opacity = opacity.toFixed(3);
        element.style.filter = opacity < 1 ? `blur(${((1 - opacity) * 14).toFixed(1)}px)` : "none";
        element.style.transform =
          `translate(-50%, -50%) translate(${(parallaxX * -14).toFixed(1)}px, ` +
          `${(parallaxY * -10).toFixed(1)}px) scale(${scale.toFixed(3)})`;
        element.style.pointerEvents = opacity > 0.8 ? "auto" : "none";
        const interactive = opacity > 0.8;
        if (element.dataset.interactive !== String(interactive)) {
          element.dataset.interactive = String(interactive);
          element.setAttribute("aria-hidden", String(!interactive));
          element.querySelectorAll("button, a").forEach((control) => {
            control.tabIndex = interactive ? 0 : -1;
          });
        }
        const dot = dotEls.current[index];
        if (dot) {
          if (Math.abs(relativeDepth) < 1.4) dot.setAttribute("aria-current", "step");
          else dot.removeAttribute("aria-current");
        }
      });

      if (depthRef.current) depthRef.current.textContent = depth.toFixed(1).padStart(4, "0");
      if (hintRef.current) hintRef.current.style.opacity = depth < 0.4 ? "1" : "0";
      if (Math.abs(targetX - parallaxX) > 0.001 || Math.abs(targetY - parallaxY) > 0.001) {
        schedule();
      }
    };

    const getScrollSpan = () => Math.max(1, scroller.scrollHeight - scroller.clientHeight);
    const returnToTeaser = () => {
      if (returningToTeaser) return;
      returningToTeaser = true;
      if (reducedMotion) {
        returnToTeaserRef.current = true;
        focusEnterAfterReturnRef.current = true;
        setPhase("teaser");
        return;
      }

      gsap.set(teaserShellRef.current, { autoAlpha: 0 });
      animationRef.current = gsap.timeline({
        onComplete: () => {
          returnToTeaserRef.current = true;
          focusEnterAfterReturnRef.current = true;
          setPhase("teaser");
        },
      });
      animationRef.current
        .to(
          [overlayRef.current.querySelector(".ssj-header"), overlayRef.current.querySelector(".ssj-journey")],
          { autoAlpha: 0, filter: "blur(5px)", duration: 0.48, ease: "power2.inOut" },
        )
        .to(
          teaserShellRef.current,
          { autoAlpha: 1, duration: 0.62, ease: "power2.out" },
          0.02,
        );
    };
    const onScroll = () => {
      const scrollTop = scroller.scrollTop;
      const scrollingBackward = scrollTop < lastScrollTop;
      lastScrollTop = scrollTop;
      if (scrollingBackward && scrollTop <= 0.5) {
        returnToTeaser();
        return;
      }
      depth = Math.min(1, Math.max(0, scrollTop / getScrollSpan())) * DEPTH;
      schedule();
    };
    const onResize = () => {
      lastScrollTop = scroller.scrollTop;
      depth = Math.min(1, Math.max(0, scroller.scrollTop / getScrollSpan())) * DEPTH;
      schedule();
    };
    const onWheel = (event) => {
      if (event.deltaY < 0 && scroller.scrollTop <= 0.5) {
        event.preventDefault();
        returnToTeaser();
      }
    };
    const onTouchStart = (event) => {
      lastTouchY = event.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (event) => {
      const touchY = event.touches[0]?.clientY;
      if (touchY === undefined || lastTouchY === null) return;
      const scrollingBackward = touchY > lastTouchY;
      lastTouchY = touchY;
      if (scrollingBackward && scroller.scrollTop <= 0.5) {
        event.preventDefault();
        returnToTeaser();
      }
    };
    const onTouchEnd = () => {
      lastTouchY = null;
    };
    const onPointerMove = (event) => {
      targetX = event.clientX / window.innerWidth - 0.5;
      targetY = event.clientY / window.innerHeight - 0.5;
      schedule();
    };
    const onKeyDown = (event) => {
      const steps = {
        ArrowDown: 0.75,
        ArrowRight: 0.75,
        PageDown: 0.9,
        ArrowUp: -0.75,
        ArrowLeft: -0.75,
        PageUp: -0.9,
      };
      if (
        scroller.scrollTop <= 0.5 &&
        (event.key === "Home" || steps[event.key] < 0)
      ) {
        event.preventDefault();
        returnToTeaser();
        return;
      }
      if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        scroller.scrollTo({
          top: event.key === "Home" ? 0 : getScrollSpan(),
          behavior: reducedMotion ? "auto" : "smooth",
        });
        return;
      }
      if (!(event.key in steps)) return;
      event.preventDefault();
      scroller.scrollBy({
        top: steps[event.key] * window.innerHeight,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    };

    scroller.addEventListener("scroll", onScroll, { passive: true });
    scroller.addEventListener("keydown", onKeyDown);
    scroller.addEventListener("wheel", onWheel, { passive: false });
    scroller.addEventListener("touchstart", onTouchStart, { passive: true });
    scroller.addEventListener("touchmove", onTouchMove, { passive: false });
    scroller.addEventListener("touchend", onTouchEnd, { passive: true });
    scroller.addEventListener("touchcancel", onTouchEnd, { passive: true });
    window.addEventListener("resize", onResize);
    if (!reducedMotion) window.addEventListener("pointermove", onPointerMove, { passive: true });
    depth = Math.min(1, Math.max(0, scroller.scrollTop / getScrollSpan())) * DEPTH;
    draw();

    return () => {
      window.cancelAnimationFrame(raf);
      scroller.removeEventListener("scroll", onScroll);
      scroller.removeEventListener("keydown", onKeyDown);
      scroller.removeEventListener("wheel", onWheel);
      scroller.removeEventListener("touchstart", onTouchStart);
      scroller.removeEventListener("touchmove", onTouchMove);
      scroller.removeEventListener("touchend", onTouchEnd);
      scroller.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      rings.forEach((ring) => {
        ring.visible = false;
      });
    };
  }, [activeExperimentId, gates, phase, reducedMotion, rings]);

  const jumpToGate = (distance) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollTo({
      top: (distance / DEPTH) * (scroller.scrollHeight - scroller.clientHeight),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  if (phase === "closed") {
    return createPortal(
      <button
        ref={orbRef}
        type="button"
        className="secret-studio-orb"
        aria-label="Open the Secret Studio"
        aria-haspopup="dialog"
        aria-expanded={false}
        title="A hidden studio experiment"
        onClick={openPortal}
      >
        <span className="secret-studio-orb-core" aria-hidden="true" />
        <span className="secret-studio-orb-halo" aria-hidden="true" />
      </button>,
      document.body,
    );
  }

  return createPortal(
    <div
      ref={overlayRef}
      className="secret-studio-portal ssj-portal"
      role="dialog"
      aria-modal={activeExperimentId ? undefined : true}
      aria-label="Secret Studio"
      data-lenis-prevent
    >
      <style>{JOURNEY_CSS}</style>

      <div
        ref={teaserShellRef}
        className={`ssj-teaser-shell${phase === "entering" ? " is-entering" : ""}${phase === "tunnel" ? " is-hidden" : ""}`}
        aria-hidden={phase === "tunnel"}
        inert={phase === "tunnel"}
      >
          <div className="secret-studio-backdrop" aria-hidden="true" />
          <div className="ssj-teaser-layout">
            <div ref={copyRef} className="secret-studio-portal-copy">
              <span className="secret-studio-eyebrow">
                <i aria-hidden="true" />
                D/C SIGNAL OFFICE — INCOMING TRANSMISSION
              </span>
              <h1>
                <span className="secret-studio-wait">
                  WAIT<span className="secret-studio-blinking-dots" aria-hidden="true"><i /><i /><i /></span>
                </span>
                <span className="secret-studio-found">YOU FOUND US.</span>
              </h1>
              <p>Welcome to the side of creativity we don&apos;t usually show.</p>
              <button
                ref={enterButtonRef}
                type="button"
                className={`secret-studio-enter${isEnterTarget ? " is-eye-target" : ""}`}
                onClick={enterStudio}
                onPointerEnter={() => {
                  enterHoverRef.current = true;
                  updateEyeAttention();
                }}
                onPointerLeave={() => {
                  enterHoverRef.current = false;
                  updateEyeAttention();
                }}
                onFocus={() => {
                  enterFocusRef.current = true;
                  updateEyeAttention();
                }}
                onBlur={() => {
                  enterFocusRef.current = false;
                  updateEyeAttention();
                }}
                disabled={phase === "entering"}
              >
                <span>{phase === "entering" ? "OPENING THE STUDIO" : "ENTER THE SECRET STUDIO"}</span>
                <span aria-hidden="true">↗</span>
              </button>
            </div>
            <div className="ssj-eye-column">
              <div
                ref={eyeStageRef}
                className={`ssj-eye-stage${isEnterTarget ? " is-eye-target" : ""}`}
              >
                <svg
                  viewBox="0 0 1000 500"
                  className="ssj-eye-svg"
                  aria-hidden="true"
                  focusable="false"
                >
                  <defs>
                    <radialGradient id="ssj-iris-gradient" cx="38%" cy="32%" r="74%">
                      <stop offset="0%" stopColor="#50e5d1" />
                      <stop offset="48%" stopColor="#176c87" />
                      <stop offset="78%" stopColor="#382c70" />
                      <stop offset="100%" stopColor="#10152e" />
                    </radialGradient>
                    <radialGradient id="ssj-sclera-gradient" cx="50%" cy="42%" r="72%">
                      <stop offset="0%" stopColor="#0d2735" />
                      <stop offset="75%" stopColor="#07131f" />
                      <stop offset="100%" stopColor="#030911" />
                    </radialGradient>
                    <radialGradient id="ssj-glint-gradient" cx="35%" cy="30%" r="70%">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="100%" stopColor="#a4fff1" />
                    </radialGradient>
                    <clipPath id="ssj-eye-clip">
                      <path d={EYE_PATH} />
                    </clipPath>
                  </defs>
                  <g className="ssj-eye-ripples">
                    <path d={EYE_PATH} className="ssj-eye-ripple ssj-eye-ripple--teal ssj-eye-ripple--one" />
                    <path d={EYE_PATH} className="ssj-eye-ripple ssj-eye-ripple--pink ssj-eye-ripple--two" />
                    <path d={EYE_PATH} className="ssj-eye-ripple ssj-eye-ripple--teal ssj-eye-ripple--three" />
                    <path d={EYE_PATH} className="ssj-eye-ripple ssj-eye-ripple--pink ssj-eye-ripple--four" />
                  </g>
                  <path
                    d={EYE_PATH}
                    className="ssj-eye-outline ssj-eye-outline--pink"
                    transform="translate(9 5)"
                  />
                  <path d={EYE_PATH} className="ssj-eye-outline ssj-eye-outline--teal" />
                  <path d={EYE_PATH} className="ssj-eye-sclera" />
                  <g clipPath="url(#ssj-eye-clip)">
                    <circle cx="500" cy="250" r="181" className="ssj-eye-iris-halo" />
                    <g ref={irisGroupRef} className="ssj-eye-iris-group">
                      <circle cx="500" cy="250" r="166" fill="url(#ssj-iris-gradient)" />
                      <g className="ssj-eye-rays">
                        {EYE_RAYS.map((ray, index) => (
                          <line
                            key={index}
                            x1={ray.x1}
                            y1={ray.y1}
                            x2={ray.x2}
                            y2={ray.y2}
                            stroke={ray.color}
                            opacity={index % 4 === 0 ? 0.82 : 0.55}
                          />
                        ))}
                      </g>
                      <circle cx="500" cy="250" r="113" className="ssj-eye-limbal-ring" />
                      <circle cx="500" cy="250" r="76" className="ssj-eye-amber-ring" />
                      <circle ref={eyePupilRef} cx="500" cy="250" r="61" className="ssj-eye-pupil" />
                      <g ref={eyeGlintRef} className="ssj-eye-glint">
                        <ellipse cx="530" cy="211" rx="19" ry="12" fill="url(#ssj-glint-gradient)" />
                        <circle cx="554" cy="230" r="4" fill="#ffffff" opacity="0.84" />
                      </g>
                    </g>
                    <rect
                      ref={upperLidRef}
                      className="ssj-eye-lid"
                      x="0"
                      y="0"
                      width="1000"
                      height="0"
                    />
                    <rect
                      ref={lowerLidRef}
                      className="ssj-eye-lid"
                      x="0"
                      y="500"
                      width="1000"
                      height="0"
                    />
                  </g>
                </svg>
              </div>
              <p ref={eyeCounterRef} className="ssj-eye-counter" aria-hidden="true">
                Eye contact · 00:00
              </p>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="secret-studio-close"
            aria-label="Close the Secret Studio portal"
            onClick={closePortal}
            disabled={phase === "entering"}
          >
            <span aria-hidden="true">×</span>
            <span className="secret-studio-sr-only">Back to website</span>
          </button>
          <p className="secret-studio-teaser-hint">Move your light around. There&apos;s more inside.</p>
      </div>
      {phase === "tunnel" && (
        <>
          {!activeExperimentId && (
            <header className="ssj-header">
              <span className="ssj-wordmark">D/C SIGNAL OFFICE <i>—</i> NO. 001</span>
              <div className="ssj-header-actions">
                <button type="button" onClick={() => jumpToGate(DEPTH)}>Contact</button>
                <button ref={closeRef} type="button" aria-label="Close Secret Studio" onClick={closePortal}>×</button>
              </div>
            </header>
          )}
          <div
            className="ssj-journey"
            aria-hidden={Boolean(activeExperimentId)}
            inert={Boolean(activeExperimentId)}
          >
            <div
              className="ssj-scroller"
              ref={scrollerRef}
              tabIndex={0}
              aria-label="Secret Studio. Scroll, swipe, or use arrow keys to move through the experiment gates."
            >
              <div className="ssj-track" style={{ height: `${100 + DEPTH * 50}vh` }}>
                <div className="ssj-stage">
                  <div className="ssj-core" aria-hidden="true" />
                  <div aria-hidden="true">
                    {rings.map((ring, index) => (
                      <div
                        key={`${ring.kind}-${index}`}
                        className={`ssj-ring ssj-ring--${ring.kind}`}
                        style={{ borderRadius: ring.radius }}
                        ref={(element) => {
                          ringEls.current[index] = element;
                        }}
                      />
                    ))}
                  </div>
                  <div className="ssj-vignette" aria-hidden="true" />
                  {gates.map((gate, index) => (
                    <section
                      className="ssj-gate"
                      key={gate.name}
                      ref={(element) => {
                        gateEls.current[index] = element;
                      }}
                      aria-label={gate.name}
                      aria-hidden="true"
                    >
                      <p className="ssj-kicker">{gate.kicker}</p>
                      <div
                        className={`ssj-title${gate.big ? " ssj-title--big" : ""}`}
                        role="heading"
                        aria-level={2}
                      >
                        {gate.title}
                      </div>
                      {gate.text && <p className="ssj-text">{gate.text}</p>}
                      {gate.experimentId && (
                        <button
                          type="button"
                          className="ssj-action"
                          tabIndex={-1}
                          onClick={() => openExperiment(gate.experimentId)}
                        >
                          {gate.action} <span aria-hidden="true">↗</span>
                        </button>
                      )}
                      {gate.mail && (
                        <a className="ssj-mail" href={`mailto:${gate.mail}`} tabIndex={-1}>
                          {gate.mail}
                        </a>
                      )}
                    </section>
                  ))}
                </div>
              </div>
            </div>

            <div className="ssj-hud ssj-depth" aria-hidden="true">
              Depth <span ref={depthRef}>00.0</span> m
            </div>
            <div className="ssj-hud ssj-hint" ref={hintRef} aria-hidden="true">
              Scroll to step through
            </div>
            <nav className="ssj-dots" aria-label="Secret Studio gates">
              {gates.map((gate, index) => (
                <button
                  key={gate.name}
                  type="button"
                  aria-label={`Jump to ${gate.name} gate`}
                  ref={(element) => {
                    dotEls.current[index] = element;
                  }}
                  onClick={() => jumpToGate(gate.d)}
                />
              ))}
            </nav>
          </div>

          {activeExperimentId && (
            <Suspense
              fallback={
                <div className="secret-studio-loading" role="status" aria-live="polite">
                  <span className="secret-studio-loading-orbit" aria-hidden="true" />
                  <p>Loading experiment</p>
                </div>
              }
            >
              <SecretStudioLab
                key={activeExperimentId}
                lenisRef={lenisRef}
                onClose={closeExperiment}
                initialExperimentId={activeExperimentId}
              />
            </Suspense>
          )}
        </>
      )}
    </div>,
    document.body,
  );
}

const JOURNEY_CSS = `
.ssj-portal{position:fixed;inset:0;z-index:9000;overflow:hidden;background:#03070c;color:#e9e6dc;font-family:'Jost','Inter',system-ui,sans-serif;font-weight:300}
.ssj-portal *{box-sizing:border-box}
.ssj-portal button,.ssj-portal a{font:inherit;color:inherit}
.ssj-portal button{cursor:pointer}
.ssj-portal :focus-visible{outline:1px solid #5ee0c4;outline-offset:4px}
.ssj-teaser-shell{position:absolute;inset:0;display:grid;place-items:center;overflow:hidden}
.ssj-portal{background:#050d17}
.ssj-portal::before{background:radial-gradient(ellipse 52% 72% at 76% 48%,rgba(24,145,145,.19),transparent 68%),radial-gradient(ellipse 34% 50% at 75% 48%,rgba(36,86,111,.13),transparent 76%),#050d17}
.ssj-portal::after{display:none}
.ssj-teaser-shell{z-index:1;display:block;padding:0}
.ssj-teaser-shell.is-hidden{visibility:hidden;opacity:0;pointer-events:none}
.ssj-teaser-shell.is-entering .ssj-eye-stage{filter:none;will-change:transform}
.ssj-teaser-shell.is-entering .ssj-eye-ripple,.ssj-teaser-shell.is-entering .secret-studio-blinking-dots i{animation-play-state:paused}
.ssj-teaser-shell::before{display:none}
.ssj-teaser-layout{position:relative;display:grid;width:min(100%,1600px);height:100%;grid-template-columns:minmax(320px,.82fr) minmax(0,1.38fr);align-items:center;gap:clamp(18px,3vw,54px);margin:0 auto;padding:clamp(48px,8vh,84px) 0 clamp(56px,8vh,86px) clamp(28px,8vw,132px)}
.ssj-teaser-shell .secret-studio-portal-copy{position:relative;z-index:3;display:flex;width:100%;max-width:600px;flex-direction:column;align-items:flex-start;padding:0;text-align:left}
.ssj-teaser-shell .secret-studio-eyebrow{display:flex;align-items:center;gap:11px;margin:0 0 clamp(22px,4vh,42px);color:rgba(185,205,202,.66);font:500 9px/1.5 'IBM Plex Mono',monospace;letter-spacing:.18em;text-transform:uppercase}
.ssj-teaser-shell .secret-studio-eyebrow i{width:24px;height:1px;flex:none;background:#54ead4;box-shadow:0 0 12px rgba(84,234,212,.7)}
.ssj-teaser-shell .secret-studio-portal-copy h1{display:flex;flex-direction:column;align-items:flex-start;gap:.03em;margin:0!important;color:#f3efce!important;font-family:'Archivo','Arial Black',sans-serif!important;font-size:clamp(3rem,5.35vw,6.2rem)!important;font-weight:800!important;line-height:.83!important;letter-spacing:-.085em!important;text-shadow:none}
.ssj-teaser-shell .secret-studio-portal-copy h1 .secret-studio-wait{display:inline-flex;align-items:flex-start;color:#f3efce;font-size:1em;line-height:.95;letter-spacing:-.09em;transform:none;transform-origin:left}
.secret-studio-blinking-dots{display:inline-flex;align-items:flex-end;gap:.035em;margin-left:.05em;padding-bottom:.08em}
.secret-studio-blinking-dots i{width:.105em;height:.105em;border-radius:50%;background:#f3efce;animation:ssj-dot-blink 1.65s ease-in-out infinite}
.secret-studio-blinking-dots i:nth-child(2){animation-delay:.24s}
.secret-studio-blinking-dots i:nth-child(3){animation-delay:.48s}
.ssj-teaser-shell .secret-studio-portal-copy h1 .secret-studio-found{display:inline-block;color:#ff6b88;line-height:.92;letter-spacing:-.085em;white-space:nowrap;transform:none;transform-origin:left;animation:ssj-focus-in 1.1s .35s both}
.ssj-teaser-shell .secret-studio-portal-copy p{max-width:34ch;margin:clamp(22px,3vh,34px) 0 0!important;color:rgba(203,216,210,.67);font:400 clamp(.78rem,1.1vw,.92rem)/1.8 'IBM Plex Mono',monospace!important;letter-spacing:0}
.ssj-teaser-shell .secret-studio-enter{display:inline-flex;min-height:48px;align-items:center;justify-content:center;gap:14px;margin:clamp(24px,4vh,38px) 0 0!important;padding:0 17px!important;border:1px solid rgba(84,234,212,.68)!important;border-radius:0!important;color:#d4f55a!important;background:transparent!important;box-shadow:0 0 25px rgba(84,234,212,.07)!important;font:500 10px/1 'IBM Plex Mono',monospace!important;letter-spacing:.12em!important;text-transform:uppercase;transition:box-shadow .25s,border-color .25s,letter-spacing .25s,color .25s}
.ssj-teaser-shell .secret-studio-enter:hover:not(:disabled),.ssj-teaser-shell .secret-studio-enter.is-eye-target{border-color:#54ead4!important;color:#f3efce!important;box-shadow:0 0 28px rgba(84,234,212,.2),inset 0 0 18px rgba(84,234,212,.05)!important;letter-spacing:.19em!important}
.ssj-teaser-shell .secret-studio-enter:focus-visible{outline:2px solid #d4f55a;outline-offset:5px}
.ssj-eye-column{position:relative;z-index:2;display:flex;min-width:0;flex-direction:column;align-items:center;justify-content:center}
.ssj-eye-stage{position:relative;width:min(78vw,1100px);aspect-ratio:2/1;flex:none;margin-left:15%;transform-origin:50% 50%;filter:drop-shadow(0 0 36px rgba(34,221,204,.13))}
.ssj-eye-svg{display:block;width:100%;height:100%;overflow:visible}
.ssj-eye-sclera{fill:url(#ssj-sclera-gradient);stroke:rgba(99,245,222,.53);stroke-width:2}
.ssj-eye-outline{fill:none;stroke-width:2;vector-effect:non-scaling-stroke}
.ssj-eye-outline--teal{stroke:#65f4dc;filter:drop-shadow(0 0 7px rgba(84,234,212,.75)) drop-shadow(0 0 24px rgba(84,234,212,.52))}
.ssj-eye-outline--pink{stroke:rgba(255,107,136,.72);filter:drop-shadow(0 0 11px rgba(255,107,136,.55))}
.ssj-eye-iris-halo{fill:rgba(65,218,203,.11);filter:blur(16px)}
.ssj-eye-iris-group{transition:filter .25s}
.ssj-eye-rays line{stroke-width:1.6;stroke-linecap:round}
.ssj-eye-limbal-ring{fill:none;stroke:rgba(3,10,24,.92);stroke-width:13}
.ssj-eye-amber-ring{fill:#070d19;stroke:#d9a64e;stroke-width:5;filter:drop-shadow(0 0 5px rgba(217,166,78,.45))}
.ssj-eye-pupil{fill:#02050b;transition:r .25s ease}
.ssj-eye-stage.is-eye-target .ssj-eye-pupil{r:76}
.ssj-eye-glint{pointer-events:none}
.ssj-eye-lid{fill:#050d17}
.ssj-eye-ripple{fill:none;stroke-width:1.5;opacity:0;transform-box:fill-box;transform-origin:center;animation:ssj-sonar 7.2s ease-out infinite}
.ssj-eye-ripple--teal{stroke:rgba(84,234,212,.4);filter:drop-shadow(0 0 5px rgba(84,234,212,.26))}
.ssj-eye-ripple--pink{stroke:rgba(255,107,136,.34)}
.ssj-eye-ripple--two{animation-delay:1.8s}
.ssj-eye-ripple--three{animation-delay:3.6s}
.ssj-eye-ripple--four{animation-delay:5.4s}
.ssj-eye-counter{position:relative;z-index:2;align-self:center;margin:15px 0 0 15%;color:rgba(174,199,195,.57);font:400 9px/1.5 'IBM Plex Mono',monospace;letter-spacing:.08em;font-variant-numeric:tabular-nums}
.ssj-teaser-shell .secret-studio-close{z-index:8}
.ssj-teaser-shell .secret-studio-teaser-hint{position:absolute;right:20px;bottom:max(15px,env(safe-area-inset-bottom));left:20px;z-index:7;margin:0;color:rgba(174,199,195,.4);font:400 9px/1.5 'IBM Plex Mono',monospace;letter-spacing:.08em;text-align:center;pointer-events:none}
@keyframes ssj-dot-blink{0%,68%,100%{opacity:.22;transform:scale(.72)}34%{opacity:1;transform:scale(1)}}
@keyframes ssj-focus-in{from{filter:blur(16px);opacity:0;transform:translateY(12px)}to{filter:blur(0);opacity:1;transform:translateY(0)}}
@keyframes ssj-sonar{0%{opacity:0;transform:scale(1)}12%{opacity:.42}100%{opacity:0;transform:scale(1.34)}}
@media(max-width:760px){
  .ssj-teaser-layout{display:flex;flex-direction:column;justify-content:flex-start;gap:clamp(7px,2vh,18px);padding:max(48px,6vh) 22px max(56px,8vh)}
  .ssj-eye-column{order:-1;width:100%;flex:none}
  .ssj-eye-stage{width:112vw;max-width:none;margin-left:0}
  .ssj-eye-counter{margin-top:5px;margin-left:0;font-size:10px}
  .ssj-teaser-shell .secret-studio-portal-copy{width:100%;max-width:560px;align-items:flex-start;margin:0 auto}
  .ssj-teaser-shell .secret-studio-eyebrow{margin-bottom:clamp(16px,2.4vh,24px);font-size:10px;letter-spacing:.12em}
  .ssj-teaser-shell .secret-studio-eyebrow i{width:18px}
  .ssj-teaser-shell .secret-studio-portal-copy h1{font-size:clamp(2.25rem,10.4vw,4.2rem)!important}
  .ssj-teaser-shell .secret-studio-portal-copy h1 .secret-studio-found{font-size:.94em}
  .ssj-teaser-shell .secret-studio-portal-copy p{max-width:34ch;margin-top:16px!important;font-size:14px!important;line-height:1.6}
  .ssj-teaser-shell .secret-studio-enter{min-height:48px!important;margin-top:19px!important;font-size:11px!important}
  .ssj-teaser-shell .secret-studio-close{min-width:44px;min-height:44px;top:max(12px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right))}
  .ssj-teaser-shell .secret-studio-teaser-hint{font-size:10px}
}
@media(max-width:380px){
  .ssj-teaser-layout{padding-right:18px;padding-left:18px}
  .ssj-teaser-shell .secret-studio-portal-copy h1{font-size:clamp(2rem,10vw,2.55rem)!important}
  .ssj-teaser-shell .secret-studio-eyebrow{font-size:9px}
  .ssj-teaser-shell .secret-studio-portal-copy p{font-size:13px!important}
}
@media(prefers-reduced-motion:reduce){.secret-studio-blinking-dots i,.ssj-teaser-shell .secret-studio-portal-copy h1 .secret-studio-found,.ssj-eye-ripple{animation:none!important;transition:none!important}.ssj-teaser-shell .secret-studio-enter{transition:none!important}.ssj-eye-pupil{transition:none!important}}
.ssj-header{position:absolute;inset:calc(18px + env(safe-area-inset-top,0px)) clamp(16px,4vw,48px) auto;z-index:12;display:flex;align-items:center;justify-content:space-between;pointer-events:none}
.ssj-wordmark{font-size:9px;letter-spacing:.18em;color:#9aa8ad}
.ssj-wordmark i{font-style:normal;color:#5ee0c4}
.ssj-header-actions{display:flex;gap:10px;pointer-events:auto}
.ssj-header-actions button{min-height:38px;border:1px solid rgba(233,230,220,.25);background:rgba(3,7,12,.54);padding:0 14px;font-size:10px;letter-spacing:.12em;text-transform:uppercase}
.ssj-header-actions button:hover{border-color:#5ee0c4}
.ssj-journey{position:absolute;inset:0}
.ssj-scroller{position:absolute;inset:0;overflow-y:auto;overscroll-behavior:contain;outline:none;scrollbar-width:none;touch-action:pan-y}
.ssj-scroller::-webkit-scrollbar{display:none}
.ssj-track{position:relative}
.ssj-stage{position:sticky;top:0;height:100vh;height:100dvh;overflow:hidden;background:radial-gradient(ellipse 60% 70% at 50% 50%,#0b2428 0,#050d14 45%,#03070c 80%)}
.ssj-core{position:absolute;left:50%;top:50%;width:16vh;height:24vh;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(ellipse,rgba(190,255,240,.55),rgba(94,224,196,.18) 40%,transparent 70%);filter:blur(10px);opacity:.7}
.ssj-vignette{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 50%,rgba(0,0,0,.75))}
.ssj-ring{position:absolute;left:50%;top:50%;width:min(46vh,78vw);height:min(70vh,112vw);border:1px solid;opacity:0;will-change:transform,opacity}
.ssj-ring--tunnel{border-color:rgba(94,224,196,.3)}
.ssj-ring--teal{border-color:#5ee0c4;border-width:1.5px;box-shadow:0 0 50px rgba(94,224,196,.35),inset 0 0 40px rgba(94,224,196,.12)}
.ssj-ring--pink{border-color:#ff6b88;box-shadow:0 0 30px rgba(255,107,136,.25)}
.ssj-gate{position:absolute;left:50%;top:50%;width:min(88vw,900px);text-align:center;opacity:0;pointer-events:none;will-change:transform,opacity,filter}
.ssj-kicker{margin:0 0 20px;font-size:10px;letter-spacing:.22em;text-transform:uppercase;color:#5ee0c4}
.ssj-title{font-weight:200;line-height:1.04;letter-spacing:-.035em;font-size:clamp(2rem,6.6vw,5.6rem)}
.ssj-title--big{font-size:clamp(2.2rem,7.3vw,6.2rem);max-width:16ch;margin:auto}
.ssj-text{margin:18px auto 0;max-width:45ch;color:#9aa8ad;font-size:clamp(13px,1.5vw,16px);line-height:1.7}
.ssj-action{margin-top:24px;padding:12px 18px;border:1px solid rgba(94,224,196,.55);background:rgba(3,7,12,.5);font-size:10px!important;letter-spacing:.12em;text-transform:uppercase;transition:border-color .2s,box-shadow .2s}
.ssj-action:hover{border-color:#5ee0c4;box-shadow:0 0 22px rgba(94,224,196,.2)}
.ssj-action span{margin-left:10px;color:#ff6b88}
.ssj-mail{display:inline-block;margin-top:22px;border-bottom:1px solid rgba(233,230,220,.25);padding-bottom:7px;text-decoration:none;font-size:clamp(1.1rem,3.8vw,3rem);font-weight:200;word-break:break-word}
.ssj-mail:hover{border-color:#ff6b88}
.ssj-hud{position:absolute;z-index:10;bottom:calc(22px + env(safe-area-inset-bottom,0px));font-size:10px;letter-spacing:.13em;color:#849197;pointer-events:none}
.ssj-depth{left:clamp(16px,4vw,44px);font-variant-numeric:tabular-nums}
.ssj-hint{left:50%;transform:translateX(-50%);transition:opacity .5s;white-space:nowrap}
.ssj-dots{position:absolute;z-index:11;right:clamp(12px,3vw,36px);top:50%;transform:translateY(-50%);display:grid;gap:9px}
.ssj-dots button{width:9px;height:9px;padding:0;border:1px solid #78858d;border-radius:50%;background:transparent;transition:background .25s,border-color .25s,box-shadow .25s}
.ssj-dots button[aria-current="step"]{background:#5ee0c4;border-color:#5ee0c4;box-shadow:0 0 10px #5ee0c4}
@media(max-width:640px){
  .ssj-wordmark{font-size:10px}
  .ssj-header-actions button{min-height:44px;font-size:11px}
  .ssj-action{min-height:48px;font-size:11px!important}
  .ssj-depth{display:none}
  .ssj-dots{gap:0;right:4px}
  .ssj-dots button{display:grid;width:36px;height:36px;place-items:center;padding:0;border:0;background:transparent;box-shadow:none}
  .ssj-dots button::before{display:block;width:8px;height:8px;border:1px solid #78858d;border-radius:50%;background:transparent;content:"";transition:background .25s,border-color .25s,box-shadow .25s}
  .ssj-dots button[aria-current="step"]{border:0;background:transparent;box-shadow:none}
  .ssj-dots button[aria-current="step"]::before{border-color:#5ee0c4;background:#5ee0c4;box-shadow:0 0 10px #5ee0c4}
  .ssj-gate{width:84vw}
  .ssj-text{max-width:34ch}
}
@media(prefers-reduced-motion:reduce){.ssj-ring,.ssj-gate{will-change:auto}.ssj-action,.ssj-header-actions button{transition:none}}
`;
