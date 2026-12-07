import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import "./secretStudio.css";
import "./secretStudioPortalRetro.css";

const SecretStudioLab = lazy(() => import("./SecretStudioLab.jsx"));

export default function SecretStudioEntrance({ lenisRef }) {
  const [portalOpen, setPortalOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [entering, setEntering] = useState(false);
  const [pulseOrigin, setPulseOrigin] = useState({ x: 0, y: 0 });
  const orbRef = useRef(null);
  const overlayRef = useRef(null);
  const pulseRef = useRef(null);
  const gatewayRef = useRef(null);
  const copyRef = useRef(null);
  const closeRef = useRef(null);
  const animationRef = useRef(null);
  const enteringRef = useRef(false);
  const restoreFocusRef = useRef(false);

  const closePortal = useCallback(() => {
    restoreFocusRef.current = true;
    enteringRef.current = false;
    setEntering(false);
    setPortalOpen(false);
  }, []);

  const openPortal = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    restoreFocusRef.current = false;
    setPulseOrigin({
      x: bounds.left + bounds.width / 2,
      y: bounds.top + bounds.height / 2,
    });
    setPortalOpen(true);
  };

  const enterStudio = () => {
    if (enteringRef.current) return;
    enteringRef.current = true;
    restoreFocusRef.current = false;
    setEntering(true);
    animationRef.current?.kill();

    const finishEntering = () => {
      enteringRef.current = false;
      setPortalOpen(false);
      setStudioOpen(true);
      setEntering(false);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !overlayRef.current) {
      finishEntering();
      return;
    }

    animationRef.current = gsap.to(overlayRef.current, {
      autoAlpha: 0,
      scale: 1.035,
      duration: 0.48,
      ease: "power2.in",
      onComplete: finishEntering,
    });
  };

  const handleStudioChange = useCallback((isOpen) => {
    setStudioOpen(isOpen);
    if (!isOpen) {
      window.requestAnimationFrame(() => orbRef.current?.focus());
    }
  }, []);

  useEffect(() => {
    if (!portalOpen) return undefined;

    const orbElement = orbRef.current;
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const lenis = lenisRef?.current;
    const lenisWasStopped = Boolean(lenis?.isStopped);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    lenis?.stop();

    const focusFrame = window.requestAnimationFrame(() => closeRef.current?.focus());
    const revealItems = copyRef.current?.querySelectorAll("[data-portal-reveal]");

    if (reducedMotion) {
      gsap.set(overlayRef.current, { autoAlpha: 1 });
      gsap.set(gatewayRef.current, { autoAlpha: 1, scale: 1 });
      gsap.set(revealItems, { autoAlpha: 1, y: 0 });
    } else {
      const maxPulseScale = (Math.hypot(window.innerWidth, window.innerHeight) * 2) / 54;
      const timeline = gsap.timeline();
      animationRef.current = timeline;
      timeline
        .set(overlayRef.current, { autoAlpha: 0 })
        .set(gatewayRef.current, { autoAlpha: 0, scale: 0.78, rotateY: -16 })
        .set(revealItems, { autoAlpha: 0, y: 20 })
        .to(overlayRef.current, { autoAlpha: 1, duration: 0.35, ease: "none" })
        .to(
          pulseRef.current,
          { autoAlpha: 0, scale: maxPulseScale, duration: 1.05, ease: "power2.out" },
          0,
        )
        .to(
          gatewayRef.current,
          { autoAlpha: 1, scale: 1, rotateY: 0, duration: 1.1, ease: "power3.out" },
          0.1,
        )
        .to(
          revealItems,
          { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.13, ease: "power3.out" },
          0.56,
        );
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !enteringRef.current) {
        event.preventDefault();
        closePortal();
        return;
      }

      if (event.key !== "Tab" || !overlayRef.current) return;
      const focusable = overlayRef.current.querySelectorAll("button:not(:disabled)");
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
      animationRef.current?.kill();
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      if (lenis && !lenisWasStopped) lenis.start();
      if (restoreFocusRef.current) {
        window.requestAnimationFrame(() => orbElement?.focus());
      }
    };
  }, [closePortal, lenisRef, portalOpen]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      {!studioOpen && (
        <button
          ref={orbRef}
          type="button"
          className={`secret-studio-orb${portalOpen ? " secret-studio-orb--hidden" : ""}`}
          aria-label="Open the Secret Studio"
          aria-haspopup="dialog"
          aria-expanded={portalOpen}
          title="A hidden studio experiment"
          onClick={openPortal}
          tabIndex={portalOpen ? -1 : 0}
        >
          <span className="secret-studio-orb-core" aria-hidden="true" />
          <span className="secret-studio-orb-halo" aria-hidden="true" />
        </button>
      )}

      {portalOpen && (
        <div
          ref={overlayRef}
          className="secret-studio-portal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="secret-studio-title"
        >
          <div className="secret-studio-backdrop" aria-hidden="true" />
          <div
            ref={pulseRef}
            className="secret-studio-energy-pulse"
            style={{ left: `${pulseOrigin.x}px`, top: `${pulseOrigin.y}px` }}
            aria-hidden="true"
          />
          <div ref={gatewayRef} className="secret-studio-gateway" aria-hidden="true">
            <span className="secret-studio-gateway-ring secret-studio-gateway-ring--outer" />
            <span className="secret-studio-gateway-ring secret-studio-gateway-ring--inner" />
            <span className="secret-studio-gateway-core" />
            <span className="secret-studio-gateway-horizon" />
          </div>

          <button
            ref={closeRef}
            type="button"
            className="secret-studio-close"
            aria-label="Close the Secret Studio portal"
            onClick={closePortal}
            disabled={entering}
          >
            <span aria-hidden="true">×</span>
            <span className="secret-studio-sr-only">Back to website</span>
          </button>

          <div ref={copyRef} className="secret-studio-portal-copy">
            <span className="secret-studio-eyebrow" data-portal-reveal>
              D/C SIGNAL OFFICE — INCOMING TRANSMISSION
            </span>
            <h1 id="secret-studio-title" data-portal-reveal>
              WAIT...<br />
              <span>YOU FOUND US.</span>
            </h1>
            <p data-portal-reveal>
              Welcome to the side of creativity we don&apos;t usually show.
            </p>
            <button
              type="button"
              className="secret-studio-enter"
              onClick={enterStudio}
              disabled={entering}
              data-portal-reveal
            >
              <span>{entering ? "OPENING THE STUDIO" : "ENTER THE SECRET STUDIO"}</span>
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        </div>
      )}

      {studioOpen && (
        <Suspense
          fallback={
            <div className="secret-studio-loading" role="status" aria-live="polite">
              <span className="secret-studio-loading-orbit" aria-hidden="true" />
              <p>Locking onto the signal</p>
            </div>
          }
        >
          <SecretStudioLab
            lenisRef={lenisRef}
            onClose={() => handleStudioChange(false)}
          />
        </Suspense>
      )}
    </>,
    document.body,
  );
}
