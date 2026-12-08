import React, { useRef, useEffect, useState, useMemo, useCallback } from "react";
import { createPortal } from "react-dom";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "@studio-freight/lenis";
import emailjs from "@emailjs/browser";
import "./App.css";
import "./premium.css";
import "./caseStudies.css";
import "./workGallery.css";
import "./teamPremium.css";
import ImmersiveScene from "./ImmersiveScene.jsx";
import SecretStudioEntrance from "./SecretStudioEntrance.jsx";

gsap.registerPlugin(ScrollTrigger);

const IMG_BASE = `${import.meta.env.BASE_URL}images/`;
const ENQUIRY_RECIPIENT_EMAIL = "dreamcatcherstudios19@gmail.com";

/* Smart Image helper: automatically tries .png, .jpg, .jpeg so no image ever breaks */
function SmartImg({ name, alt = "", className = "", style = {}, onLoad, draggable = false, loading }) {
  const cleanName = name.replace(/\.(png|jpg|jpeg|webp)$/i, "");
  const extensions = [".png", ".jpg", ".jpeg", ".jpg.jpeg", ".webp"];
  const [extIndex, setExtIndex] = useState(0);

  const src = `${IMG_BASE}${cleanName}${extensions[extIndex]}`;

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      draggable={draggable}
      loading={loading}
      onLoad={onLoad}
      onError={() => {
        if (extIndex < extensions.length - 1) {
          setExtIndex(extIndex + 1);
        }
      }}
    />
  );
}

function SiteBackground() {
  const motesRef = useRef(null);

  useEffect(() => {
    const container = motesRef.current;
    if (!container) return undefined;

    const motes = Array.from({ length: 26 }, () => {
      const mote = document.createElement("i");
      mote.className = "mote";
      mote.style.left = `${Math.random() * 100}%`;
      mote.style.top = `${45 + Math.random() * 55}%`;
      mote.style.animationDuration = `${12 + Math.random() * 14}s`;
      mote.style.animationDelay = `${-Math.random() * 20}s`;
      mote.style.setProperty("--dx", `${Math.random() * 120 - 60}px`);
      container.appendChild(mote);
      return mote;
    });

    return () => motes.forEach((mote) => mote.remove());
  }, []);

  return (
    <div className="bg" aria-hidden="true">
      <i className="o o1" />
      <i className="o o2" />
      <i className="o o3" />
      <div className="grid" />
      <div className="motes" ref={motesRef} />
    </div>
  );
}

/* NAVBAR */
function Navbar({ onOpenWork }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav className={`nav ${scrolled ? "nav-scrolled" : ""}`}>
      <div className="nav-container">
        <a href="#hero" className="nav-brand">Dreamcatcher Studios</a>
        <button
          className={`nav-toggle ${menuOpen ? "active" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
        >
          <span /><span /><span />
        </button>
        <div id="primary-navigation" className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
          <a
            href="#work-gallery"
            onClick={(event) => {
              event.preventDefault();
              setMenuOpen(false);
              onOpenWork?.();
            }}
          >
            Our Work
          </a>
          <a href="#services" onClick={() => setMenuOpen(false)}>Services</a>
          <a href="#case-studies" onClick={() => setMenuOpen(false)}>Gallery</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#team" onClick={() => setMenuOpen(false)}>Team</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
        </div>
      </div>
    </nav>
  );
}

/* HERO (CLEAN FULLSCREEN BACKGROUND VIDEO) */
function Hero() {
  const sectionRef = useRef();
  const videoWrapRef = useRef();

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const el = sectionRef.current;
        const vwrap = videoWrapRef.current;
        if (!el) return;
        const scroll = Math.max(0, window.scrollY);
        const fadeFactor = Math.max(0.15, window.innerHeight * 0.33);
        const progress = Math.min(1, scroll / fadeFactor);
        el.style.opacity = String(1 - progress);
        if (vwrap) vwrap.style.opacity = String(1 - progress);
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section className="hero" id="hero" ref={sectionRef}>
      <div
        ref={videoWrapRef}
        className="hero-video-wrap"
        style={{ position: "fixed", inset: 0, zIndex: -1, pointerEvents: "none" }}
      >
        <video
          src="./videos/facade_prob3.mp4?v=2"
          poster={`${IMG_BASE}facade.png`}
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
          controlsList="nodownload"
          disablePictureInPicture
          className="hero-bg-video"
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          onCanPlay={(e) => {
            e.currentTarget.play().catch(() => {});
          }}
        />
      </div>
    </section>
  );
}

/* ABOUT */
function About() {
  const ref = useRef();

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(".about-inner > *", { clearProps: "all" });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <div className="about-section" id="about" ref={ref}>
      <div className="about-inner">
        <div className="about-copy">
          <div className="about-eyebrow">
            <span className="about-quote-mark" aria-hidden="true">//</span>
            <span className="section-label section-label-about">About Us</span>
          </div>
          <h2 className="about-heading" aria-label="Crafting Immersive Digital Experiences">
            <span aria-hidden="true">Crafting</span>
            <span aria-hidden="true">Immersive</span>
            <span aria-hidden="true">Digital</span>
            <span className="about-heading-accent" aria-hidden="true">Experiences</span>
          </h2>
          <p className="about-text">
            At Dreamcatcher Studios, we are pioneers in the art of projection mapping,
            immersive installations, and interactive experiences. Founded with a passion for
            blending technology and creativity, we transform ordinary spaces into extraordinary
            visual spectacles that captivate audiences worldwide.
          </p>
          <p className="about-text">
            From large-scale building facades to intimate brand activations, our multidisciplinary
            team of artists, engineers, and storytellers works hand-in-hand with clients to bring
            bold visions to life. We harness the latest in real-time rendering, spatial computing,
            and audiovisual design to deliver experiences that leave lasting impressions.
          </p>
          <p className="about-text">
            Whether it&#39;s a product launch that demands the wow factor, an immersive room that
            transports visitors to another world, or a live event that fuses light, sound, and motion &mdash;
            Dreamcatcher Studios is where imagination meets execution.
          </p>
        </div>
        <div className="about-work-showcase" aria-label="Selected Dreamcatcher Studios projects">
          <div className="about-work-feature">
            <img
              src={`${IMG_BASE}galleries/real-eyes/PH3_5237.jpg.jpeg`}
              alt="Colorful projection mapping across a building facade at a live event"
              loading="lazy"
            />
          </div>
          <div className="about-feature-rail" role="list" aria-label="Studio capabilities">
            <div className="about-feature-item" role="listitem">
              <svg viewBox="0 0 32 32" aria-hidden="true">
                <path d="m16 3 12 7-12 7L4 10l12-7Z M4 16l12 7 12-7 M4 22l12 7 12-7" />
              </svg>
              <span>Projection<br />Mapping</span>
            </div>
            <div className="about-feature-item" role="listitem">
              <svg viewBox="0 0 32 32" aria-hidden="true">
                <path d="m16 3 12 7v12l-12 7-12-7V10l12-7Z M4 10l12 7 12-7 M16 17v12" />
              </svg>
              <span>Immersive<br />Installations</span>
            </div>
            <div className="about-feature-item" role="listitem">
              <svg viewBox="0 0 32 32" aria-hidden="true">
                <path d="M7 4v24l21-12L7 4Z" />
              </svg>
              <span>Interactive<br />Experiences</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* SCROLLING IMAGE MARQUEE */
function ImageMarquee() {
  const row1 = [
    "facade",
    "PH3_4191",
    "Projection mapping",
    "WhatsApp Image 2026-04-08 at 1.50.34 PM",
    "Work01",
    "WhatsApp Image 2026-04-08 at 1.50.35 PM (1)",
    "product",
    "Work03",
    "WhatsApp Image 2026-04-08 at 1.50.36 PM",
    "Work",
    "Work05",
  ];

  const row2 = [
    "WhatsApp Image 2026-04-08 at 1.50.35 PM",
    "WhatsApp Image 2026-04-08 at 1.50.35 PM (2)",
    "Work02",
    "PH3_5237",
    "WhatsApp Image 2026-04-08 at 1.50.36 PM (1)",
    "Work04",
    "WhatsApp Image 2026-04-08 at 1.50.36 PM (2)",
    "Work06",
    "WhatsApp Image 2026-04-08 at 1.50.35 PM (3)",
    "Work08",
    "WhatsApp Image 2026-04-08 at 1.50.37 PM",
    "Work02",
  ];

  const renderRow = (images, direction) => {
    const doubled = [...images, ...images];
    return (
      <div className={`marquee-track marquee-${direction}`}>
        {doubled.map((name, i) => (
          <div
            key={i}
            className="marquee-item"
            aria-hidden={i >= images.length}
          >
            <SmartImg alt={name} name={name} />
            <span className="marquee-item-index">{String((i % images.length) + 1).padStart(2, "0")}</span>
            <span className="marquee-item-label">Dreamcatcher <i /> Visual archive</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <section className="marquee-section" aria-label="Selected project imagery">
      <header className="marquee-intro">
        <div>
          <span className="marquee-eyebrow">Selected frames</span>
          <h2>Light, in motion.</h2>
        </div>
        <p>Moments from spaces transformed into experiences.</p>
      </header>
      <div className="marquee-fade-left"></div>
      <div className="marquee-fade-right"></div>
      {renderRow(row1, "left")}
      {renderRow(row2, "right")}
    </section>
  );
}

/* SERVICES */
const servicesData = [
  {
    id: "01",
    title: "PROJECTION\nMAPPING",
    kicker: "ARCHITECTURAL ILLUSION",
    desc: "Large-scale projection mapping for facades, landmarks, and public spaces.",
    feature: "Turn architecture into a living canvas",
    story: "We blend light, sound, and spatial geometry to transform static structures into dynamic narrative landmarks. By fusing high-lumen projection technology with precision 3D surface tracking, we don’t just illuminate surfaces—we reshape how audiences perceive scale, physical permanence, and public space.",
    highlights: [
      "Landmark & Facade Transformations",
      "Real-Time Warping & Calibration",
      "Synchronized Audio-Visual Scoring",
    ],
    img: "facade",
    poster: "galleries/all-work/facade.jpeg",
    vid: "./videos/facade.mp4",
  },
  {
    id: "02",
    title: "BRAND\nEXPERIENCES",
    kicker: "EXPERIENTIAL ACTIVATION",
    desc: "Interactive activations that bring people closer to your brand.",
    feature: "Make every brand moment unforgettable",
    story: "Passive viewing is over. We build tactile, story-driven brand environments that invite audiences to interact directly with your identity. From international product reveals to bespoke experiential pop-ups, our activations bridge physical presence with digital reach to turn attendees into active participants and brand advocates.",
    highlights: [
      "Interactive Product Launches",
      "High-Engagement Pop-Up Retail",
      "Multi-Sensory Spatial Storytelling",
    ],
    img: "product",
    poster: "galleries/all-work/product.png",
    vid: "./videos/product.mp4",
  },
  {
    id: "03",
    title: "IMMERSIVE\nINSTALLATIONS",
    kicker: "SPATIAL COMPUTING & ENVIRONMENTS",
    desc: "Responsive environments shaped by movement, sound, and touch.",
    feature: "Give people a space to explore, linger, and remember",
    story: "Where art meets ambient technology. We architect permanent and touring sensory spaces that react to touch, sound, motion, and biometric flow. Every installation balances cinematic visual weight with delicate human-scale interaction, giving visitors a personal world they can shape in real time.",
    highlights: [
      "Motion & Depth-Sensing Environments",
      "Generative Light & Sound Sculptures",
      "Museum, Gallery & Flagship Integration",
    ],
    img: "interactive",
    poster: "interactive.jpeg",
    vid: null,
  },
  {
    id: "04",
    title: "CONTENT\nPRODUCTION",
    kicker: "VISUAL DIRECTION & CGI",
    desc: "Bespoke CGI and motion crafted for any canvas.",
    feature: "Create visuals that linger long after the lights fade",
    story: "High-concept visual storytelling tailored specifically for non-standard canvases. Whether rendering hyper-realistic 3D CGI, procedural animation, or custom real-time game-engine visuals, our studio crafts bespoke motion that maximizes screen real estate and commands visual focus across any format.",
    highlights: [
      "Custom 3D & Procedural Animation",
      "Real-Time Unreal Engine / Notch Assets",
      "Ultra-Wide & Non-Standard Format Renders",
    ],
    img: "Robot",
    poster: "galleries/all-work/Robot.png",
    vid: "./videos/Robot_Intro_1.mp4",
  },
];

const SERVICES_AUTOPLAY_MS = 7000;

function Services() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [stageWidth, setStageWidth] = useState(0);
  const [stageHeight, setStageHeight] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => typeof window !== "undefined"
      && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [playingPreviewId, setPlayingPreviewId] = useState(null);
  const [videoService, setVideoService] = useState(null);
  const [videoError, setVideoError] = useState(false);

  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const stageRef = useRef(null);
  const modalCloseRef = useRef(null);
  const progressRef = useRef(0);
  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);
  const focusActiveOnChangeRef = useRef(false);
  const previewVideoRefs = useRef(new Map());
  const activeCardButtonRef = useRef(null);
  const isPaused = isHovered || hasFocus || isDragging || Boolean(videoService);
  const activeService = servicesData[activeIndex];
  const layoutWidth = stageWidth || (typeof window !== "undefined" ? window.innerWidth : 0);

  const selectService = useCallback((index) => {
    const nextIndex = (index + servicesData.length) % servicesData.length;
    progressRef.current = 0;
    setActiveIndex(nextIndex);
  }, []);

  const stepService = useCallback((direction) => {
    progressRef.current = 0;
    setActiveIndex((currentIndex) => (
      (currentIndex + direction + servicesData.length) % servicesData.length
    ));
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);

    mediaQuery.addEventListener?.("change", updatePreference);
    return () => mediaQuery.removeEventListener?.("change", updatePreference);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const measure = () => {
      const bounds = stage.getBoundingClientRect();
      setStageWidth(bounds.width);
      setStageHeight(bounds.height);
    };
    measure();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!focusActiveOnChangeRef.current) return;
    focusActiveOnChangeRef.current = false;
    activeCardButtonRef.current?.focus();
  }, [activeIndex]);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 82%",
          once: true,
        },
      });

      timeline.fromTo(
        headerRef.current,
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, ease: "power3.out" },
      );
      timeline.fromTo(
        stageRef.current,
        { y: 42, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.85, ease: "power3.out" },
        "-=0.38",
      );
    }, sectionRef);

    return () => context.revert();
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion || isPaused) return undefined;

    const startedAt = performance.now() - progressRef.current * SERVICES_AUTOPLAY_MS;
    const timer = window.setInterval(() => {
      const nextProgress = Math.min(
        1,
        (performance.now() - startedAt) / SERVICES_AUTOPLAY_MS,
      );
      progressRef.current = nextProgress;

      if (nextProgress >= 1) {
        progressRef.current = 0;
        setActiveIndex((currentIndex) => (
          (currentIndex + 1) % servicesData.length
        ));
      }
    }, 40);

    return () => window.clearInterval(timer);
  }, [activeIndex, isPaused, prefersReducedMotion]);

  useEffect(() => {
    const previews = previewVideoRefs.current;
    previews.forEach((preview, serviceId) => {
      if (
        serviceId !== activeService.id
        || videoService
        || prefersReducedMotion
        || !activeService.vid
      ) {
        preview.pause();
        return;
      }

      const playRequest = preview.play();
      if (playRequest && typeof playRequest.catch === "function") {
        playRequest.catch((error) => {
          if (error.name !== "AbortError") {
            console.error("Unable to play service preview video.", error);
            setPlayingPreviewId(null);
          }
        });
      }
    });

    return () => {
      previews.forEach((preview) => preview.pause());
    };
  }, [activeService.id, activeService.vid, prefersReducedMotion, videoService]);

  useEffect(() => {
    if (!videoService) return undefined;

    const previousFocus = document.activeElement;
    const focusFrame = window.requestAnimationFrame(() => modalCloseRef.current?.focus());
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setVideoService(null);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener("keydown", closeOnEscape);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [videoService]);

  const handleKeyDown = (event) => {
    if (videoService) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusActiveOnChangeRef.current = true;
      stepService(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusActiveOnChangeRef.current = true;
      stepService(1);
    }
  };

  const handlePointerDown = (event) => {
    if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTime: performance.now(),
      velocity: 0,
      horizontal: false,
      ignored: false,
      captureTarget: event.target,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId || drag.ignored) return;

    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;
    if (!drag.horizontal && (Math.abs(deltaX) > 8 || Math.abs(deltaY) > 8)) {
      if (Math.abs(deltaY) >= Math.abs(deltaX)) {
        drag.ignored = true;
        setIsDragging(false);
        return;
      }

      drag.horizontal = true;
      suppressClickRef.current = true;
      drag.captureTarget.setPointerCapture?.(event.pointerId);
    }

    if (!drag.horizontal) return;

    event.preventDefault();
    const now = performance.now();
    const elapsed = Math.max(1, now - drag.lastTime);
    drag.velocity = (event.clientX - drag.lastX) / elapsed;
    drag.lastX = event.clientX;
    drag.lastTime = now;
    setDragOffset(deltaX);
  };

  const finishPointerDrag = (event, cancelled = false) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    dragRef.current = null;
    setIsDragging(false);
    setDragOffset(0);

    if (!drag.horizontal) return;

    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 250);

    if (cancelled) return;

    const deltaX = event.clientX - drag.startX;
    const threshold = Math.max(44, stageWidth * 0.06);
    if (Math.abs(deltaX) >= threshold || Math.abs(drag.velocity) >= 0.35) {
      const direction = deltaX < 0 || drag.velocity < -0.35 ? 1 : -1;
      stepService(direction);
    }
  };

  const handleCardClick = (event, index, service) => {
    if (suppressClickRef.current) {
      event.preventDefault();
      suppressClickRef.current = false;
      return;
    }

    if (index !== activeIndex) {
      selectService(index);
      return;
    }

    if (service.vid) {
      setVideoError(false);
      setVideoService(service);
    }
  };

  const handleBlurCapture = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setHasFocus(false);
  };

  return (
    <section
      id="services"
      className="svc-section"
      ref={sectionRef}
      aria-labelledby="svc-heading"
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setHasFocus(true)}
      onBlurCapture={handleBlurCapture}
    >
      <div className="svc-inner">
        <header className="svc-header" ref={headerRef}>
          <div className="svc-header-copy">
            <span className="svc-eyebrow">WHAT WE DO</span>
            <h2 className="svc-heading" id="svc-heading">
              WE BUILD EXPERIENCES
              <br />
              THAT <span className="svc-heading-highlight">PEOPLE REMEMBER</span>
            </h2>
          </div>
          <div className="svc-counter" aria-live="polite" aria-atomic="true">
            <span>{activeService.id}</span>
            <i aria-hidden="true">/</i>
            {String(servicesData.length).padStart(2, "0")}
          </div>
        </header>

        <div
          className={`svc-stage${isDragging ? " svc-stage-dragging" : ""}`}
          ref={stageRef}
          role="region"
          aria-label="Services carousel"
          aria-roledescription="carousel"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishPointerDrag}
          onPointerCancel={(event) => finishPointerDrag(event, true)}
        >
          <div className="svc-stage-fade" aria-hidden="true" />
          {servicesData.map((service, index) => {
            let offset = index - activeIndex;
            if (offset > servicesData.length / 2) offset -= servicesData.length;
            if (offset < -servicesData.length / 2) offset += servicesData.length;

            const distance = Math.abs(offset);
            const step = layoutWidth <= 700
              ? layoutWidth * 0.62
              : stageHeight > 0 && stageHeight <= 225
                ? Math.min(layoutWidth * 0.58, stageHeight * (16 / 9) * 0.74)
                : layoutWidth * 0.58;
            const scale = distance === 0 ? 1 : distance === 1 ? 0.82 : 0.68;
            const tilt = offset === 0 ? 0 : -offset * 4;
            const isActive = index === activeIndex;

            return (
              <article
                className="svc-slide"
                key={service.id}
                data-distance={offset}
                aria-label={`${index + 1} of ${servicesData.length}: ${service.title.replace(/\n/g, " ")}`}
                style={{
                  "--svc-shift-x": `${offset * step + dragOffset}px`,
                  "--svc-scale": scale,
                  "--svc-tilt": `${tilt}deg`,
                  zIndex: servicesData.length - distance,
                  opacity: distance === 0 ? 1 : distance === 1 ? 0.74 : 0.22,
                }}
              >
                <button
                  className="svc-card-button"
                  type="button"
                  tabIndex={isActive ? 0 : -1}
                  aria-label={
                    service.vid
                      ? `${isActive ? "Watch" : "Select"} ${service.title.replace(/\n/g, " ")}`
                      : `Select ${service.title.replace(/\n/g, " ")}`
                  }
                  aria-current={isActive ? "true" : undefined}
                  onClick={(event) => handleCardClick(event, index, service)}
                  ref={isActive ? activeCardButtonRef : null}
                >
                  <SmartImg
                    name={service.img}
                    alt=""
                    className="svc-poster"
                    draggable={false}
                  />
                  {service.vid && (
                    <video
                      ref={(element) => {
                        if (element) previewVideoRefs.current.set(service.id, element);
                        else previewVideoRefs.current.delete(service.id);
                      }}
                      className="svc-preview-video"
                      src={service.vid}
                      poster={`${IMG_BASE}${service.poster}`}
                      muted
                      loop
                      playsInline
                      preload={isActive ? "auto" : "none"}
                      aria-hidden="true"
                      data-playing={playingPreviewId === service.id}
                      onPlaying={() => setPlayingPreviewId(service.id)}
                      onPause={() => setPlayingPreviewId((current) => (
                        current === service.id ? null : current
                      ))}
                    />
                  )}
                  <span className="svc-card-shade" aria-hidden="true" />
                  <span
                    className={`svc-card-copy${isActive ? " svc-card-copy-active" : ""}`}
                    key={`${service.id}-${activeIndex}`}
                  >
                    <span className="svc-card-meta">
                      <span className="svc-card-number">{service.id}</span>
                      <span className="svc-card-kicker">{service.kicker}</span>
                    </span>
                    <span className="svc-card-title">{service.title}</span>
                    <span className="svc-card-description">{service.desc}</span>
                    <span className="svc-watch-pill">
                      {service.vid ? "WATCH REEL" : "SERVICE OVERVIEW"}
                      <span aria-hidden="true">↗</span>
                    </span>
                  </span>
                </button>
              </article>
            );
          })}
        </div>

        <nav className="svc-controls" aria-label="Services carousel controls">
          <button
            className="svc-arrow"
            type="button"
            aria-label="Previous service"
            onClick={() => stepService(-1)}
          >
            <span aria-hidden="true">←</span>
          </button>
          <button
            className="svc-arrow"
            type="button"
            aria-label="Next service"
            onClick={() => stepService(1)}
          >
            <span aria-hidden="true">→</span>
          </button>
        </nav>

        <div
          className="svc-details"
          key={activeService.id}
          aria-live="polite"
          aria-atomic="true"
        >
          <div className="svc-detail-feature">
            <span className="svc-detail-eyebrow">
              {activeService.id} / {activeService.kicker}
            </span>
            <h3>{activeService.feature}</h3>
          </div>
          <p className="svc-detail-story">{activeService.story}</p>
          <ol className="svc-highlights">
            {activeService.highlights.map((highlight, index) => (
              <li
                className="svc-highlight"
                key={highlight}
                style={{ animationDelay: `${index * 90}ms` }}
              >
                <span className="svc-highlight-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{highlight}</span>
              </li>
            ))}
          </ol>
        </div>

      </div>

      {videoService && (
        <div
          className="fullscreen svc-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="svc-modal-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) setVideoService(null);
          }}
        >
          <div className="svc-modal-content">
            <h2 className="svc-modal-title" id="svc-modal-title">
              {videoService.title.replace(/\n/g, " ")}
            </h2>
            <button
              className="svc-modal-close"
              type="button"
              aria-label="Close service video"
              ref={modalCloseRef}
              onClick={() => setVideoService(null)}
            >
              ×
            </button>
            <video
              src={videoService.vid}
              autoPlay
              controls
              controlsList="nodownload"
              disablePictureInPicture
              onError={() => setVideoError(true)}
            />
            {videoError && (
              <p className="svc-modal-error" role="status">
                This service video could not be loaded. Please try again later.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

const caseStudies = [
  {
    id: "fort-of-light",
    cardImage: "galleries/real-eyes/PH3_5237.jpg.jpeg",
    client: "TOKYO LIGHTS 2024",
    title: "Real Eyes, Realise, Real Lies",
    result: "12th edition · 3 nights",
    tag: "PROJECTION MAPPING",
    location: "Shinjuku-ku, Tokyo, Japan",
    year: "2024",
    cover: "galleries/real-eyes/PH3_5237.jpg.jpeg",
    format: "12th 1minute Projection Mapping Competition",
    scale: "Meiji Memorial Picture Gallery & adjacent stadium",
    description:
      "Presented at TOKYO LIGHTS 2024, Real Eyes, Realise, Real Lies brought a projection-mapping story to the Meiji Memorial Picture Gallery and its neighboring stadium. Created for the 12th 1minute Projection Mapping Competition, the work explored the event’s “Mirror” theme across three nights in Shinjuku.",
    stats: [
      { value: "12th", label: "Competition edition" },
      { value: "Sep 14–16", label: "TOKYO LIGHTS 2024" },
      { value: "Mirror", label: "Competition theme" },
    ],
    gallery: [
      { image: "galleries/real-eyes/real-eyes-gallery.png", caption: "TOKYO LIGHTS 2024 facade projection" },
      { image: "galleries/real-eyes/Butterfly Bloom on a Grand Façade.png", caption: "Colorful butterfly projection on the Picture Gallery" },
      { image: "galleries/real-eyes/Mystical Eyes Over Neoclassical Stone.png", caption: "Mystical eyes across the neoclassical facade" },
      { image: "galleries/real-eyes/Neon Liquid Projection on Grand Facade.png", caption: "Neon liquid patterns across the facade" },
      { image: "galleries/real-eyes/Neon Palace Projection Mapping.png", caption: "Neon palace projection across the building" },
      { image: "galleries/real-eyes/Neon Rainbow Projection on Monumental Facade.png", caption: "Rainbow light across the monumental facade" },
      { image: "galleries/real-eyes/Neon Spider Over the Grand Facade.png", caption: "Green spider projection on the facade" },
      { image: "galleries/real-eyes/Rainbow Tree Projection on Golden Façade.png", caption: "Rainbow tree on the golden facade" },
      { image: "galleries/real-eyes/Bioluminescent Gothic Spider Cathedral.png", caption: "Bioluminescent spiders and eyes across the gothic facade" },
      { image: "galleries/real-eyes/Neon Vines and Fingertips of Creation.png", caption: "Neon vines and hands reaching toward a glowing center" },
    ],
  },
  {
    id: "tower-of-voices",
    cardImage: "galleries/be-and-it-is/Projection mapping.png",
    client: "EXPO 2025 OSAKA",
    title: "Be And it is",
    result: "Shining Hat pavilion · Toyo Ito",
    tag: "LIVE EXPERIENCE",
    location: "Yumeshima, Osaka, Japan",
    year: "2025",
    cover: "galleries/be-and-it-is/Projection mapping.png",
    format: "Expo 2025 Osaka ceremony venue",
    scale: "Circular canopy and cylindrical pavilion",
    description:
      "Created for Expo 2025 Osaka, BE AND IT IS brings its projection story to the Shining Hat, the striking Yumeshima pavilion designed by Toyo Ito. Its broad circular canopy and sculptural form set the stage for a memorable experience on the exposition waterfront.",
    stats: [
      { value: "Expo 2025", label: "Osaka, Kansai" },
      { value: "Toyo Ito", label: "Architect" },
      { value: "Temporary", label: "Exposition venue" },
    ],
    gallery: [
      { image: "galleries/be-and-it-is/Cracked Marble Face on a Golden Projection Dome.png", caption: "Cracked marble face over the Shining Hat" },
      { image: "galleries/be-and-it-is/Galaxy Vortex on a Golden Pavilion.png", caption: "Galaxy vortex across the canopy" },
      { image: "galleries/be-and-it-is/Golden Library Projection at Night.png", caption: "Golden library projection at night" },
      { image: "galleries/be-and-it-is/Neon Bird Over the Golden Canopy.png", caption: "Neon bird above the canopy" },
      { image: "galleries/be-and-it-is/Neon Fountain Projection on a Grand Facade.png", caption: "Neon fountain over the facade" },
      { image: "galleries/be-and-it-is/Neon Vines on a Golden Pavilion.png", caption: "Neon vines across the pavilion" },
      { image: "galleries/be-and-it-is/Neon Vortex Projection on a Golden Dome.png", caption: "Neon vortex across the dome" },
      { image: "galleries/be-and-it-is/Radiant Fountain Projection on a Curved Building.png", caption: "Radiant fountain on the curved building" },
      { image: "galleries/be-and-it-is/Radiant Reflections on a Golden Pavilion.png", caption: "Radiant reflections across the pavilion" },
      { image: "galleries/be-and-it-is/Vivid Phoenix Projection on a Cylindrical Façade.png", caption: "Vivid phoenix on the cylindrical facade" },
    ],
  },
  {
    id: "arena-awakens",
    cardImage: "WhatsApp Image 2026-04-08 at 1.50.35 PM (2).jpeg",
    client: "DUBLIN WINTER LIGHTS",
    title: "Eclipsed to Eternal",
    result: "3D mapping · 2 cultures",
    tag: "ARCHITECTURAL MAPPING",
    location: "Dublin, Ireland",
    year: "2025",
    cover: "WhatsApp Image 2026-04-08 at 1.50.35 PM (2).jpeg",
    format: "Dublin Winter Lights Festival",
    scale: "Architectural projection mapping",
    description:
      "Created for Dublin Winter Lights 2023, Eclipsed to Eternal transformed neoclassical architecture into a canvas for a vivid projection-mapping story. Precision 3D mapping wove Ukrainian and Irish cultural motifs across the architecture, connecting heritage, mythology, and contemporary life.",
    stats: [
      { value: "2025", label: "Dublin Winter Lights" },
      { value: "3D", label: "Surface mapping" },
      { value: "2", label: "Cultures in dialogue" },
    ],
    gallery: [
      { image: "galleries/eclipsed-to-eternal/Cyber-Galactic Neoclassical Projection Mapping.png", caption: "Cyber-galactic projection across the neoclassical facade" },
      { image: "galleries/eclipsed-to-eternal/Neoclassical Façade in Blue and Gold Light.png", caption: "Blue and gold light across the neoclassical facade" },
      { image: "galleries/eclipsed-to-eternal/Neoclassical Projection Light Show.png", caption: "Projection light show across the GPO" },
      { image: "galleries/eclipsed-to-eternal/Neoclassical Tree of Life Projection.png", caption: "Tree of life projection across the facade" },
      { image: "galleries/eclipsed-to-eternal/Neon Circuitry on a Grand Façade.png", caption: "Neon circuitry across the facade" },
      { image: "galleries/eclipsed-to-eternal/Neon Circuitry on the Grand Facade.png", caption: "Electric circuit patterns across the facade" },
      { image: "galleries/eclipsed-to-eternal/Neon Leaf Projection on Grand Facade.png", caption: "Neon leaves across the neoclassical facade" },
      { image: "galleries/eclipsed-to-eternal/Neon Lotus Light Show on a Grand Façade.png", caption: "Neon lotus light across the facade" },
      { image: "galleries/eclipsed-to-eternal/Neon-Outlined Neoclassical Façade at Night.png", caption: "Golden outline lighting at night" },
      { image: "galleries/eclipsed-to-eternal/Radiant Phoenix Projection on a Grand Façade.png", caption: "Radiant phoenix across the facade" },
    ],
  },
  {
    id: "river-of-light",
    cardImage: "galleries/river-of-light/2.png",
    client: "JANKI SETU FESTIVAL",
    title: "River of Light",
    result: "346 m bridge · 9 nights",
    tag: "PUBLIC ART",
    location: "Janki Setu Bridge, Rishikesh, Uttarakhand",
    year: "2025",
    format: "Riverfront festival",
    scale: "346 m bridge · 274 m main span",
    useStaticStageImage: true,
    description:
      "At Janki Setu in Rishikesh, River of Light brings the bridge to life above the Ganga. The projection spans the 346-metre structure, highlighting its 274-metre main river span for a riverside audience.",
    stats: [
      { value: "346 m", label: "Total bridge length" },
      { value: "274 m", label: "Main river span" },
      { value: "9 nights", label: "Festival run" },
    ],
    cover: "galleries/river-of-light/2.png",
    gallery: [
      { image: "galleries/river-of-light/2.png", caption: "Ram and Sita illuminate Janki Setu at dusk" },
      { image: "galleries/river-of-light/3.png", caption: "Golden figures projected across the bridge at sunset" },
      { image: "galleries/river-of-light/4.png", caption: "Ram and Sita bring color to the bridge at sunset" },
      { image: "galleries/river-of-light/5.png", caption: "Tricolour projection across Janki Setu" },
      { image: "galleries/river-of-light/6.png", caption: "Shiva imagery illuminating the bridge" },
      { image: "galleries/river-of-light/7.png", caption: "Red and gold motifs across the bridge" },
    ],
  },
  {
    id: "sacred-dusk",
    cardImage: "galleries/resonance/01.png",
    client: "TOKYO METROPOLITAN GOVERNMENT",
    title: "Resonance",
    result: "Daily show · 18:00–21:30",
    tag: "PROJECTION MAPPING",
    cover: "galleries/resonance/01.png",
    containStageImage: true,
    showGalleryStrip: false,
    location: "Shinjuku-ku, Tokyo, Japan",
    year: "2025",
    format: "Daily projection mapping",
    scale: "Tokyo Metropolitan Government Building No. 1 · East Wall",
    description:
      "Resonance transforms the East Wall of the Tokyo Metropolitan Government Building No. 1 into a luminous canvas in the heart of Shinjuku. The public projection runs daily from 18:00 to 21:30, with show start times varying by season and beginning at 19:30 from May through August.",
    stats: [
      { value: "18:00–21:30", label: "Daily show window" },
      { value: "19:30", label: "May–August start" },
      { value: "East Wall", label: "Projection venue" },
    ],
    gallery: [
      { image: "galleries/resonance/01.png", caption: "Tokyo Metropolitan Government Building No. 1" },
      { image: "galleries/resonance/02.jpg", caption: "East Wall projection" },
      { image: "galleries/resonance/04.jpg", caption: "Shinjuku after dark" },
      { image: "galleries/resonance/05.jpg", caption: "Golden portal projection" },
      { image: "galleries/resonance/06.jpg", caption: "Geometric colour sequence on the East Wall" },
      { image: "galleries/resonance/07.jpg", caption: "Luminous gateway installation" },
      { image: "galleries/resonance/08.jpg", caption: "Radiant eye artwork" },
      { image: "galleries/resonance/09.jpg", caption: "Meditative figure among the stars" },
      { image: "galleries/resonance/10.jpg", caption: "Floral projection composition" },
      { image: "galleries/resonance/11.jpg", caption: "Playful celestial character" },
      { image: "galleries/resonance/12.jpg", caption: "Golden wave motif" },
      { image: "galleries/resonance/13.jpg", caption: "Bird in flight across the facade" },
      { image: "galleries/resonance/14.jpg", caption: "Cosmic mandala projection" },
    ],
  },
];

const getCaseStudyLocationLabel = (caseStudy) =>
  [caseStudy.location, caseStudy.year].filter(Boolean).join(" · ");

function LightArtShowcase({
  lenisRef,
  initialCaseStudyId = "river-of-light",
  standalone = false,
  onCloseStandalone,
}) {
  const riverIndex = caseStudies.findIndex((caseStudy) => caseStudy.id === "river-of-light");
  const requestedCaseId = new URLSearchParams(window.location.search).get("case-study");
  const requestedCaseIndex = caseStudies.findIndex((caseStudy) => caseStudy.id === requestedCaseId);
  const configuredCaseIndex = caseStudies.findIndex((caseStudy) => caseStudy.id === initialCaseStudyId);
  const initialCaseIndex = requestedCaseIndex >= 0
    ? requestedCaseIndex
    : configuredCaseIndex >= 0
      ? configuredCaseIndex
      : riverIndex;
  const [activeIndex, setActiveIndex] = useState(initialCaseIndex);
  const [detailOpen, setDetailOpen] = useState(requestedCaseIndex >= 0);
  const [selectedGallery, setSelectedGallery] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const detailBackRef = useRef(null);
  const lightboxRef = useRef(null);
  const galleryTriggerRef = useRef(null);
  const galleryPointerRef = useRef(null);
  const carouselTrackRef = useRef(null);
  const playbackElapsedRef = useRef(0);
  const dragStartRef = useRef(null);
  const suppressClickRef = useRef(false);
  const [progress, setProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const caseStudy = caseStudies[activeIndex];
  const galleryImageIndexes = useMemo(
    () => caseStudy.gallery.reduce((indexes, item, index) => {
      if (item.image) indexes.push(index);
      return indexes;
    }, []),
    [caseStudy],
  );
  const selectedGalleryPosition =
    selectedGallery === null ? -1 : galleryImageIndexes.indexOf(selectedGallery.index);
  const isGalleryOpen = selectedGallery !== null;
  const nextCase = caseStudies[(activeIndex + 1) % caseStudies.length];
  const closeDetails = useCallback(() => {
    setDetailOpen(false);
    const url = new URL(window.location.href);
    url.searchParams.delete("case-study");
    url.hash = "case-studies";
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
    if (standalone) onCloseStandalone?.(caseStudy.id);
  }, [standalone, onCloseStandalone, caseStudy.id]);

  useEffect(() => {
    if (standalone || requestedCaseIndex < 0) return undefined;

    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        const showcase = document.getElementById("case-studies");
        if (!showcase) return;
        const targetY = showcase.getBoundingClientRect().top + window.scrollY;
        lenisRef?.current?.scrollTo(targetY, { immediate: true, force: true });
        window.scrollTo({ top: targetY, left: 0, behavior: "auto" });
      });
    });

    return () => {
      cancelAnimationFrame(firstFrame);
      if (secondFrame) cancelAnimationFrame(secondFrame);
    };
  }, [requestedCaseIndex, lenisRef, standalone]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener?.("change", updatePreference);
    return () => mediaQuery.removeEventListener?.("change", updatePreference);
  }, []);

  useEffect(() => {
    if (reducedMotion || isDragging || detailOpen || standalone) return undefined;

    let previousTime = performance.now();
    const timer = window.setInterval(() => {
      const currentTime = performance.now();
      playbackElapsedRef.current += currentTime - previousTime;
      previousTime = currentTime;

      if (playbackElapsedRef.current >= 5000) {
        playbackElapsedRef.current = 0;
        setProgress(0);
        setActiveIndex((index) => (index + 1) % caseStudies.length);
        return;
      }

      setProgress(playbackElapsedRef.current / 5000);
    }, 50);

    return () => window.clearInterval(timer);
  }, [reducedMotion, isDragging, detailOpen, standalone]);

  useEffect(() => {
    const track = carouselTrackRef.current;
    const activeCard = track?.children[activeIndex];
    if (!track || !activeCard) return undefined;

    const updateTrackPosition = () => {
      const activeCenter = activeCard.offsetLeft + activeCard.offsetWidth / 2;
      track.style.transform = `translate3d(${window.innerWidth / 2 - activeCenter}px, -50%, 0)`;
    };

    updateTrackPosition();
    const resizeObserver = new ResizeObserver(updateTrackPosition);
    resizeObserver.observe(activeCard);
    window.addEventListener("resize", updateTrackPosition);
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateTrackPosition);
    };
  }, [activeIndex]);

  useEffect(() => {
    if (!detailOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    const activeLenis = lenisRef?.current;
    document.body.style.overflow = "hidden";
    activeLenis?.stop();
    const focusFrame = requestAnimationFrame(() => detailBackRef.current?.focus());

    return () => {
      document.body.style.overflow = previousOverflow;
      activeLenis?.start();
      cancelAnimationFrame(focusFrame);
    };
  }, [detailOpen, lenisRef]);

  useEffect(() => {
    if (!isGalleryOpen) {
      galleryTriggerRef.current?.focus?.();
      return undefined;
    }
    const focusFrame = requestAnimationFrame(() => lightboxRef.current?.focus());
    return () => {
      cancelAnimationFrame(focusFrame);
    };
  }, [isGalleryOpen]);

  const navigateGallery = useCallback((direction) => {
    setSelectedGallery((current) => {
      if (current === null || galleryImageIndexes.length < 2) return current;
      const currentPosition = galleryImageIndexes.indexOf(current.index);
      const nextPosition =
        (currentPosition + direction + galleryImageIndexes.length) % galleryImageIndexes.length;
      return { ...current, index: galleryImageIndexes[nextPosition] };
    });
  }, [galleryImageIndexes]);

  const handleGalleryPointerDown = (event) => {
    if (!(event.target instanceof HTMLImageElement)
      || !event.target.classList.contains("case-lightbox-image")) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    galleryPointerRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
    };
    event.target.setPointerCapture(event.pointerId);
  };

  const handleGalleryPointerUp = (event) => {
    const pointer = galleryPointerRef.current;
    if (!pointer || pointer.pointerId !== event.pointerId) return;
    galleryPointerRef.current = null;
    const deltaX = event.clientX - pointer.startX;
    const deltaY = event.clientY - pointer.startY;
    if (Math.abs(deltaX) >= 48 && Math.abs(deltaX) > Math.abs(deltaY)) {
      navigateGallery(deltaX < 0 ? 1 : -1);
    }
  };

  useEffect(() => {
    if (!detailOpen && selectedGallery === null) return undefined;
    const handleKeyDown = (event) => {
      if (selectedGallery !== null) {
        if (event.key === "Escape") {
          setSelectedGallery(null);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          navigateGallery(-1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          navigateGallery(1);
        }
      } else if (event.key === "Escape") {
        closeDetails();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [detailOpen, selectedGallery, closeDetails, navigateGallery]);

  useEffect(() => {
    if (selectedGallery === null || detailOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    const activeLenis = lenisRef?.current;
    document.body.style.overflow = "hidden";
    activeLenis?.stop();
    return () => {
      document.body.style.overflow = previousOverflow;
      activeLenis?.start();
    };
  }, [selectedGallery, detailOpen, lenisRef]);

  const selectCase = (index) => {
    const nextIndex = (index + caseStudies.length) % caseStudies.length;
    playbackElapsedRef.current = 0;
    setProgress(0);
    setActiveIndex(nextIndex);
  };

  const seekCarousel = (event) => {
    const value = Math.min(Number(event.currentTarget.value), caseStudies.length - 0.001);
    const targetIndex = Math.floor(value);
    const targetProgress = value - targetIndex;
    playbackElapsedRef.current = targetProgress * 5000;
    setProgress(targetProgress);
    setActiveIndex(targetIndex);
  };

  const handleCarouselKeyDown = (event) => {
    if (event.target instanceof Element && event.target.closest(".case-carousel-progress")) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      selectCase(activeIndex + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      selectCase(activeIndex - 1);
    }
  };

  const handlePointerDown = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (!(event.target instanceof Element) || !event.target.closest(".case-carousel-card-select")) return;

    const track = carouselTrackRef.current;
    if (!track) return;
    const matrix = new DOMMatrixReadOnly(getComputedStyle(track).transform);
    dragStartRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTime: performance.now(),
      velocity: 0,
      origin: matrix.m41,
      moved: false,
    };
  };

  const handlePointerMove = (event) => {
    const drag = dragStartRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;
    if (!drag.moved) {
      if (Math.abs(deltaX) < 6 && Math.abs(deltaY) < 6) return;
      if (Math.abs(deltaY) > Math.abs(deltaX)) {
        dragStartRef.current = null;
        return;
      }
      drag.moved = true;
      setIsDragging(true);
      if (carouselTrackRef.current) carouselTrackRef.current.style.transition = "none";
      event.currentTarget.setPointerCapture(event.pointerId);
    }

    const now = performance.now();
    const elapsed = Math.max(1, now - drag.lastTime);
    drag.velocity = (event.clientX - drag.lastX) / elapsed;
    drag.lastX = event.clientX;
    drag.lastTime = now;
    const track = carouselTrackRef.current;
    if (track) track.style.transform = `translate3d(${drag.origin + deltaX}px, -50%, 0)`;
  };

  const finishPointerDrag = (event) => {
    const drag = dragStartRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragStartRef.current = null;

    if (drag.moved) {
      suppressClickRef.current = true;
      const track = carouselTrackRef.current;
      if (track) {
        const deltaX = event.clientX - drag.startX;
        const momentum = Math.max(-260, Math.min(260, drag.velocity * 220));
        const projectedX = drag.origin + deltaX + momentum;
        const closestIndex = Array.from(track.children).reduce((closest, card, index) => {
          const center = card.offsetLeft + card.offsetWidth / 2 + projectedX;
          const distance = Math.abs(center - window.innerWidth / 2);
          return distance < closest.distance ? { index, distance } : closest;
        }, { index: activeIndex, distance: Number.POSITIVE_INFINITY }).index;
        track.style.removeProperty("transition");
        selectCase(closestIndex);
      }
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 100);
    }

    setIsDragging(false);
  };

  const openDetails = () => {
    const url = new URL(window.location.href);
    url.searchParams.set("case-study", caseStudy.id);
    url.hash = "case-studies";
    window.location.assign(url.toString());
  };

  const showDetailCase = (index) => {
    const nextIndex = (index + caseStudies.length) % caseStudies.length;
    selectCase(nextIndex);
    const url = new URL(window.location.href);
    url.searchParams.set("case-study", caseStudies[nextIndex].id);
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
    setSelectedGallery(null);
    requestAnimationFrame(() => {
      const overlay = document.querySelector(".case-detail-overlay");
      if (overlay) overlay.scrollTop = 0;
    });
  };

  const galleryButton = (item, index, inDetail = false) => item.image ? (
    <button
      type="button"
      className="case-gallery-tile"
      key={`${caseStudy.id}-${item.image || item.caption}`}
      aria-label={`Enlarge ${item.caption}`}
      onClick={(event) => {
        galleryTriggerRef.current = event.currentTarget;
        setSelectedGallery({ index, inDetail });
      }}
    >
      <SmartImg
        className={`case-gallery-image${item.image.startsWith("galleries/resonance/") ? " case-gallery-image--contain" : ""}`}
        name={item.image}
        alt={item.caption}
        loading="lazy"
      />
      <span className="case-gallery-caption">{item.caption}</span>
    </button>
  ) : (
    <div
      className="case-gallery-tile case-gallery-tile--visual"
      key={`${caseStudy.id}-${item.caption}`}
      role="img"
      aria-label={item.caption}
    >
      <span className="case-gallery-visual-index">{String(index + 1).padStart(2, "0")}</span>
      <span className="case-gallery-caption case-gallery-caption--visible">{item.caption}</span>
    </div>
  );

  return (
    <>
      {!standalone && (
        <section
          className="light-showcase-section"
          id="case-studies"
          aria-labelledby="case-carousel-heading"
        >
        <div className="light-showcase-inner">
          <h2 className="case-carousel-heading" id="case-carousel-heading">Gallery</h2>
          <div
            className={`case-carousel${isDragging ? " is-dragging" : ""}`}
            tabIndex={0}
            role="group"
            aria-label="Case study carousel. Drag or use left and right arrow keys to navigate."
            onKeyDown={handleCarouselKeyDown}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishPointerDrag}
            onPointerCancel={finishPointerDrag}
          >
            <div
              className={`case-carousel-track${isDragging ? " is-dragging" : ""}`}
              ref={carouselTrackRef}
              aria-label="Featured gallery"
            >
              {caseStudies.map((item, index) => {
                const isActive = index === activeIndex;
                return (
                  <article
                    className={`case-carousel-card${isActive ? " is-active" : ""}`}
                    key={item.id}
                    aria-current={isActive ? "true" : undefined}
                  >
                    <button
                      type="button"
                      className="case-carousel-card-select"
                      onClick={() => {
                        if (suppressClickRef.current) {
                          suppressClickRef.current = false;
                          return;
                        }
                        if (isActive) openDetails();
                        else selectCase(index);
                      }}
                      aria-label={`${isActive ? "Read full case study:" : "Show case study:"} ${item.title}`}
                    >
                      <SmartImg
                        name={item.cardImage}
                        alt=""
                        className="case-carousel-image"
                        loading={index < 3 ? "eager" : "lazy"}
                      />
                      <span className="case-carousel-shade" aria-hidden="true" />
                      <span className="case-carousel-card-copy">
                        <span className="case-carousel-tag">{item.tag}</span>
                        <strong>{item.title}</strong>
                        <small>{item.client} · {item.result}</small>
                        <span className="case-carousel-read">
                          <i aria-hidden="true">↗</i>
                          Read more
                        </span>
                      </span>
                    </button>
                  </article>
                );
              })}
            </div>
            <div className="case-carousel-controls">
              <input
                className="case-carousel-progress"
                type="range"
                min="0"
                max={caseStudies.length}
                step="0.001"
                value={Math.min(activeIndex + progress, caseStudies.length - 0.001)}
                onChange={seekCarousel}
                aria-label="Choose a case study"
                style={{
                  "--case-progress": `${((activeIndex + progress) / caseStudies.length) * 100}%`,
                }}
              />
            </div>
          </div>
        </div>
        </section>
      )}

      {detailOpen &&
        createPortal(
          <div
            className="case-detail-overlay"
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-detail-title"
          >
            <div className="case-detail-inner">
              <div className="case-detail-topbar">
                <button
                  type="button"
                  className="case-detail-back"
                  ref={detailBackRef}
                  onClick={closeDetails}
                >
                  ← Back to gallery
                </button>
                <div className="case-detail-controls">
                  <span className="case-detail-counter">
                    {String(activeIndex + 1).padStart(2, "0")} / {String(caseStudies.length).padStart(2, "0")}
                  </span>
                  <button type="button" className="case-detail-step" aria-label="Previous case study" onClick={() => showDetailCase(activeIndex - 1)}>←</button>
                  <button type="button" className="case-detail-step" aria-label="Next case study" onClick={() => showDetailCase(activeIndex + 1)}>→</button>
                </div>
              </div>
              {caseStudy.cover ? (
                <SmartImg
                  className={`case-detail-hero${caseStudy.cover.startsWith("galleries/resonance/") ? " case-detail-hero--contain" : ""}`}
                  name={caseStudy.cover}
                  alt={caseStudy.title}
                />
              ) : (
                <div className="case-detail-hero case-detail-hero--visual" aria-hidden="true">
                  <span>PROJECT ARCHIVE</span>
                  <strong>{caseStudy.title}</strong>
                  <i>{getCaseStudyLocationLabel(caseStudy)}</i>
                </div>
              )}
              <h2 className="case-detail-title" id="case-detail-title">{caseStudy.title}</h2>
              <div className="case-detail-facts">
                {[
                  ["Location", caseStudy.location],
                  ...(caseStudy.year ? [["Year", caseStudy.year]] : []),
                  ["Format", caseStudy.format],
                  ["Scale", caseStudy.scale],
                ].map(([label, value]) => (
                  <div className="case-detail-fact" key={label}>
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
              <div className="case-detail-story">
                <p className="case-detail-description">{caseStudy.description}</p>
                <div className="case-detail-stats">
                  {caseStudy.stats.map((stat) => (
                    <div className="case-detail-stat" key={stat.label}>
                      <strong>{stat.value}</strong>
                      <span>{stat.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              {caseStudy.gallery.some((item) => item.image) && (
                <section className="case-detail-gallery" aria-labelledby="case-detail-gallery-title">
                  <h3 id="case-detail-gallery-title">Gallery</h3>
                  <div className="case-detail-gallery-grid">
                    {caseStudy.gallery.map((item, index) => galleryButton(item, index, true))}
                  </div>
                </section>
              )}
              <button
                type="button"
                className="case-detail-next"
                aria-label={`Next case study: ${nextCase.title}`}
                onClick={() => showDetailCase(activeIndex + 1)}
              >
                <span><small>Next case study</small><strong>{nextCase.title}</strong></span>
                <i aria-hidden="true">→</i>
              </button>
            </div>
          </div>,
          document.body,
        )}

      {selectedGallery !== null &&
        createPortal(
          <div
            className="case-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`Image ${selectedGalleryPosition + 1} of ${galleryImageIndexes.length}: ${caseStudy.gallery[selectedGallery.index].caption}`}
            tabIndex={-1}
            ref={lightboxRef}
            onClick={(event) => {
              const clickedImage = event.target instanceof Element
                && event.target.closest(".case-lightbox-image");
              if (!clickedImage) setSelectedGallery(null);
            }}
          >
            <div className="case-lightbox-frame">
              <figure
                className="case-lightbox-content"
                onPointerDown={handleGalleryPointerDown}
                onPointerUp={handleGalleryPointerUp}
                onPointerCancel={() => {
                  galleryPointerRef.current = null;
                }}
              >
                <SmartImg
                  className="case-lightbox-image"
                  name={caseStudy.gallery[selectedGallery.index].image}
                  alt={caseStudy.gallery[selectedGallery.index].caption}
                  draggable={false}
                />
                <figcaption>
                  <span>{caseStudy.gallery[selectedGallery.index].caption}</span>
                  <small aria-live="polite">
                    {String(selectedGalleryPosition + 1).padStart(2, "0")} / {String(galleryImageIndexes.length).padStart(2, "0")}
                  </small>
                </figcaption>
              </figure>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

/* FULL WORK GALLERY */
function WorkGallery({ onBack, inline = false, id = undefined }) {
  const featuredNames = [
    "galleries/river-of-light/2.png",
    "galleries/all-work/PH3_4191.jpg.jpeg",
    "galleries/all-work/Robot.png",
    "galleries/be-and-it-is/Projection mapping.png",
    "galleries/all-work/WhatsApp Image 2026-04-08 at 1.50.35 PM (1).jpeg",
    "galleries/all-work/Work02.png",
    "galleries/all-work/Work05.png",
    "galleries/river-of-light/3.png",
    "galleries/river-of-light/4.png",
  ];
  const [selectedWork, setSelectedWork] = useState(null);
  const [showAllWork, setShowAllWork] = useState(!inline);
  const viewAllButtonRef = useRef(null);
  const allWorkBackRef = useRef(null);

  const work = [
    ["galleries/river-of-light/2.png", "Divine Visions at Dusk", "Cultural Projection"],
    ["galleries/river-of-light/3.png", "Nation's Pride", "Projection Mapping"],
    ["galleries/river-of-light/4.png", "Revered Deities", "Cultural Projection"],
    ["galleries/river-of-light/5.png", "Tricolor Tribute", "Projection Mapping"],
    ["galleries/river-of-light/6.png", "Shiva in Blue Light", "Cultural Projection"],
    ["galleries/river-of-light/7.png", "Sacred Om in Light", "Projection Mapping"],
    ["galleries/all-work/PH3_4191.jpg.jpeg", "Live Visuals", "Event Experience"],
    ["galleries/real-eyes/PH3_5237.jpg.jpeg", "Spatial Storytelling", "Installation"],
    ["galleries/be-and-it-is/Projection mapping.png", "Projection Mapping", "Architecture / Light"],
    ["galleries/all-work/Robot.png", "Real-time Worlds", "Unreal Engine"],
    ["WhatsApp Image 2026-04-08 at 1.50.34 PM.jpeg", "The Experience", "Brand World"],
    ["WhatsApp Image 2026-04-08 at 1.50.35 PM.jpeg", "Built for Wonder", "Spatial Design"],
    ["galleries/all-work/WhatsApp Image 2026-04-08 at 1.50.35 PM (1).jpeg", "Light Across the City", "Projection Mapping"],
    ["WhatsApp Image 2026-04-08 at 1.50.35 PM (2).jpeg", "A New Perspective", "Spatial Experience"],
    ["galleries/all-work/WhatsApp Image 2026-04-08 at 1.50.35 PM (3).jpeg", "The Living Canvas", "Immersive Media"],
    ["WhatsApp Image 2026-04-08 at 1.50.36 PM.jpeg", "Signal / Space", "Interactive Media"],
    ["galleries/all-work/WhatsApp Image 2026-04-08 at 1.50.36 PM (1).jpeg", "Light in the Round", "Spatial Experience"],
    ["galleries/all-work/WhatsApp Image 2026-04-08 at 1.50.36 PM (2).jpeg", "Colour in Motion", "Live Production"],
    ["galleries/all-work/WhatsApp Image 2026-04-08 at 1.50.37 PM.jpeg", "In the Moment", "Live Experience"],
    ["galleries/all-work/Work.png", "Visual Architecture", "Digital Art"],
    ["galleries/all-work/Work01.png", "Light and Form", "Experience Design"],
    ["galleries/all-work/Work02.png", "Interactive Worlds", "Immersive Media"],
    ["galleries/all-work/Work03.png", "Future Spaces", "Content Design"],
    ["galleries/all-work/Work04.png", "Brand in Motion", "Visual Identity"],
    ["galleries/all-work/Work05.png", "Night Projection", "Projection Mapping"],
    ["galleries/all-work/Work06.png", "Atmospheric Light", "Live Production"],
    ["galleries/all-work/Work08.png", "Digital Environment", "Immersive Art"],
    ["galleries/all-work/facade.jpeg", "Facade Mapping", "Projection Mapping"],
    ["galleries/all-work/product.png", "Brand Experiences", "Brand Activation"],
  ];

  useEffect(() => {
    if (!inline || !showAllWork) return undefined;

    const previousOverflow = document.body.style.overflow;
    const viewAllButton = viewAllButtonRef.current;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !document.getElementById("work-gallery-lightbox")) {
        setShowAllWork(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    const focusFrame = requestAnimationFrame(() => allWorkBackRef.current?.focus());
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      cancelAnimationFrame(focusFrame);
      viewAllButton?.focus();
    };
  }, [inline, showAllWork]);

  useEffect(() => {
    if (!selectedWork) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setSelectedWork(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedWork]);

  const homePattern = ["big", "small", "tall", "small", "wide", "tall", "small", "wide", "small"];
  const allWorkPattern = ["wide", "small", "tall", "big", "small", "small", "tall", "wide", "small"];
  const featuredWork = featuredNames
    .map((filename) => work.find((item) => item[0] === filename))
    .filter(Boolean);
  const sectionId = id || undefined;

  const renderWorkGrid = (items, pattern, gridLabel) => (
    <div className="work-gallery-grid" role="group" aria-label={gridLabel}>
      {items.map(([filename, title, category], index) => {
        const shape = pattern[index % pattern.length];
        const workIndex = work.findIndex((item) => item[0] === filename) + 1;
        return (
          <button
            type="button"
            className={`work-gallery-item work-gallery-item--${shape}`}
            key={filename}
            aria-label={`View ${title}, ${category}`}
            onClick={() => setSelectedWork({
              src: `${IMG_BASE}${encodeURI(filename)}`,
              title,
              category,
              index: workIndex,
            })}
          >
            <img
              src={`${IMG_BASE}${encodeURI(filename)}`}
              alt={`${title} — ${category}`}
              loading="lazy"
            />
            <span className="work-gallery-item-shade" aria-hidden="true" />
            <span className="work-gallery-item-info">
              <small>{category}</small>
              <strong>{title}</strong>
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <main
      className={`work-gallery-page${inline ? " work-gallery-page--inline" : ""}`}
      id={sectionId || (!inline ? "work-gallery-standalone" : undefined)}
    >
      {!inline && (
        <div className="work-gallery-topbar work-gallery-standalone-topbar">
          <button className="work-gallery-back" type="button" onClick={onBack}>
            <span aria-hidden="true">&#8592;</span> Back
          </button>
          <span className="work-gallery-index">All work · {work.length}</span>
        </div>
      )}
      {(!inline || !showAllWork) && <header className="work-gallery-header">
        <span className="section-label">Selected Work</span>
        <h1>Our <em>work</em></h1>
        <p>
          A selection of projection mapping, immersive environments, and visual experiences built
          for spaces that deserve to be remembered.
        </p>
      </header>}
      {inline ? renderWorkGrid(featuredWork, homePattern, "Featured work") : renderWorkGrid(work, allWorkPattern, "All work")}
      {inline && (
        <button
          ref={viewAllButtonRef}
          className="work-gallery-view-all"
          type="button"
          onClick={() => setShowAllWork(true)}
        >
          View all work ({work.length})
        </button>
      )}
      {inline && showAllWork && createPortal(
        <div
          className="work-gallery-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`All work, ${work.length} projects`}
          data-lenis-prevent
        >
          <div className="work-gallery-overlay-topbar">
            <button
              ref={allWorkBackRef}
              className="work-gallery-back"
              type="button"
              onClick={() => setShowAllWork(false)}
            >
              <span aria-hidden="true">&#8592;</span> Back
            </button>
            <span className="work-gallery-index">All work · {work.length}</span>
          </div>
          {renderWorkGrid(work, allWorkPattern, "All work")}
        </div>,
        document.body,
      )}
      {selectedWork &&
        createPortal(
          <div
            className="work-lightbox"
            id="work-gallery-lightbox"
            role="presentation"
            onClick={(event) => {
              if (
                !(event.target instanceof Element) ||
                !event.target.closest(".work-lightbox-dialog > img")
              ) {
                setSelectedWork(null);
              }
            }}
          >
            <section
              className="work-lightbox-dialog"
              role="dialog"
              aria-modal="true"
              aria-label={`${selectedWork.title} image preview`}
              data-lenis-prevent
            >
              <img src={selectedWork.src} alt={`${selectedWork.title} — ${selectedWork.category}`} />
              <div className="work-lightbox-caption">
                <small>
                  {String(selectedWork.index).padStart(2, "0")} / {selectedWork.category}
                </small>
                <strong>{selectedWork.title}</strong>
              </div>
            </section>
          </div>,
          document.body,
        )}
    </main>
  );
}

/* ============================================================================
   TEAM SECTION (SUBTLE, BRIEF PAUSE AT THE END)
   ============================================================================ */
function Team() {
  const [showAllTeam, setShowAllTeam] = useState(() => window.location.hash === "#team-all");

  const team = useMemo(
    () => [
      {
        name: "Aman Jajoria",
        role: "Founder & Creative Director",
        img: "Aman Jajoria",
      },
      {
        name: "Sunil Jaiswal",
        role: "Associate Producer",
        img: "Sunil Jaiswal",
      },
      {
        name: "Rohit Kumar",
        role: "Senior Creative Producer",
        img : "Rohit Kumar"
      },
      {
        name: "Shalini Singh",
        role: "Business Development Manager",
        img: "Shalini Singh",
      },
      {
        name: "Nishant Kumar",
        role: "Project Manager",
        img: "Nishant Kumar",
      },
      {
        name: "Sonali Srivastava",
        role: "Senior Compositing/Motion Graphics Artist",
        img: "Sonali Srivastava",
      },
      {
        name: "Sonia Saini",
        role: "Creative Producer",
        img: "Sonia Saini",
      },
      {
        name: "Aman Kumar",
        role: "Unreal Engine Artist",
        img: "Aman Kumar",
      },
      {
        name: "Akash Singh",
        role: "3D Artist",
        img: "Akash Singh",
      },
    ],
    []
  );
  const visibleTeam = team
    .filter((member) => member.img && member.img !== "null")
    .slice(0, 4);

  useEffect(() => {
    const syncTeamView = () => setShowAllTeam(window.location.hash === "#team-all");
    window.addEventListener("popstate", syncTeamView);
    window.addEventListener("hashchange", syncTeamView);
    return () => {
      window.removeEventListener("popstate", syncTeamView);
      window.removeEventListener("hashchange", syncTeamView);
    };
  }, []);

  const openAllTeam = () => {
    window.history.pushState({ teamView: "all" }, "", "#team-all");
    setShowAllTeam(true);
  };

  const closeAllTeam = () => {
    window.history.replaceState(null, "", "#team");
    setShowAllTeam(false);
  };

  const renderTeamCards = (members) =>
    members.map((member) => {
      return (
        <article key={member.name} className="team-slide-card">
          <div className="team-slide-img-wrap">
            <SmartImg alt={member.name} draggable={false} name={member.img} />
            <div className="team-slide-overlay" />
          </div>

          <div className="team-slide-body">
            <span className="team-slide-role">{member.role}</span>
            <h3 className="team-slide-name">{member.name}</h3>
          </div>
        </article>
      );
    });

  return (
    <>
      <section className="team-scroll-section" id="team">
        <div className="team-pinned-wrap">
          <div className="team-top-header">
            <div>
              <span className="section-label team-label">The Visionaries</span>
              <h2 className="section-heading team-heading">OUR TEAM</h2>
            </div>

            <div className="team-header-controls">
              <span className="team-page-status">01 / {String(visibleTeam.length).padStart(2, "0")}</span>
              <button
                type="button"
                className="team-view-more"
                onClick={openAllTeam}
                aria-controls="team-all-list"
              >
                View More
              </button>
            </div>
          </div>

          <div className="team-scroll-viewport">
            <div className="team-scroll-track" id="team-member-list">
              {renderTeamCards(visibleTeam)}
            </div>
          </div>
        </div>
      </section>

      {showAllTeam &&
        createPortal(
          <div
            className="team-all-page"
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-labelledby="team-all-heading"
          >
            <div className="team-all-page-inner">
              <div className="team-all-page-header">
                <div>
                  <span className="section-label team-label">The Visionaries</span>
                  <h2 className="section-heading team-heading" id="team-all-heading">
                    OUR TEAM
                  </h2>
                </div>
                <button type="button" className="team-view-more" onClick={closeAllTeam}>
                  Back to Team
                </button>
              </div>
              <div className="team-all-grid" id="team-all-list">
                {renderTeamCards(team)}
              </div>
            </div>
          </div>,
          document.body
        )}

    </>
  );
}

/* CONTACT */
function Contact() {
  const ref = useRef();
  const formRef = useRef();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [senderEmail, setSenderEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    emailjs
      .sendForm("service_7motm9c", "template_0g33n48", formRef.current, "WpEh7-Ww_0nLe8ZPQ")
      .then(() => {
        setSent(true);
        setSending(false);
        formRef.current.reset();
        setSenderEmail("");
        setTimeout(() => setSent(false), 5000);
      })
      .catch(() => {
        setSending(false);
        alert("Something went wrong. Please try again.");
      });
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".contact-label",
        { x: -30, opacity: 0 },
        {
          scrollTrigger: { trigger: ref.current, start: "top 85%", toggleActions: "play none none none" },
          x: 0,
          opacity: 1,
          duration: 0.8,
          immediateRender: false,
        }
      );
      gsap.fromTo(
        ".contact-heading",
        { y: 60, opacity: 0 },
        {
          scrollTrigger: { trigger: ref.current, start: "top 85%", toggleActions: "play none none none" },
          y: 0,
          opacity: 1,
          duration: 1.2,
          ease: "power3.out",
          immediateRender: false,
        }
      );
      gsap.fromTo(
        ".form-group, .form-row",
        { y: 40, opacity: 0 },
        {
          scrollTrigger: { trigger: ".contact-form", start: "top 90%", toggleActions: "play none none none" },
          y: 0,
          opacity: 1,
          stagger: 0.15,
          duration: 0.8,
          ease: "power3.out",
          immediateRender: false,
        }
      );
      gsap.fromTo(
        ".contact-form button",
        { y: 30, opacity: 0 },
        {
          scrollTrigger: { trigger: ".contact-form", start: "top 85%", toggleActions: "play none none none" },
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power3.out",
          immediateRender: false,
        }
      );
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section className="contact-section" id="contact" ref={ref}>
      <div className="contact-inner">
        <div className="contact-intro">
          <span className="section-label contact-label">Get In Touch</span>
          <h2 className="contact-heading">
            Let&apos;s Create <span className="contact-heading-highlight">Something Unreal</span>
          </h2>
          <p className="contact-intro-copy">
            Direct project enquiries, technical feasibility consultations, and studio visits in Noida
          </p>
        </div>
        <div className="contact-layout">
          <form className="contact-form" ref={formRef} onSubmit={handleSubmit}>
            <input type="hidden" name="to_email" value={ENQUIRY_RECIPIENT_EMAIL} />
            <input type="hidden" name="reply_to" value={senderEmail} />
            <div className="form-row">
              <div className="form-group">
                <label>Your Name</label>
                <input type="text" name="from_name" placeholder="John" required />
              </div>
              <div className="form-group">
                <label>Brand / Company</label>
                <input type="text" name="company" placeholder="Your brand name" required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="from_email"
                  placeholder="you@yourbrand.com"
                  value={senderEmail}
                  onChange={(event) => setSenderEmail(event.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Project Type</label>
                <select name="project_type" required>
                  <option value="">Select a discipline</option>
                  <option value="projection_mapping">Projection Mapping</option>
                  <option value="brand_experiences">Brand Experiences</option>
                  <option value="immersive_installations">Immersive Installations</option>
                  <option value="content_production">Content Production</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Tell us about the project</label>
              <textarea
                rows="3"
                name="message"
                placeholder="Describe the space, brand objective, target date, and scale..."
                required
              />
            </div>
            <div className="contact-form-actions">
              <button type="submit" disabled={sending}>
                <span>{sent ? "Message Sent ✓" : sending ? "Sending..." : "SEND INQUIRY"}</span>
                {!sent && !sending && (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                )}
              </button>
              <p className="contact-disclaimer">No spam. Direct response within 24 hours.</p>
            </div>
          </form>

          <div className="map-section">
            <div className="map-address">
              <div className="map-heading">
                <span className="section-label">Our Location</span>
                <div className="contact-socials">
              <a
                href="https://www.instagram.com/dreamcatcherstudios19/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="social-icon social-ig"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <defs>
                    <radialGradient id="igGrad" cx="30%" cy="107%" r="150%">
                      <stop offset="0%" stopColor="#fdf497" />
                      <stop offset="5%" stopColor="#fdf497" />
                      <stop offset="45%" stopColor="#fd5949" />
                      <stop offset="60%" stopColor="#d6249f" />
                      <stop offset="90%" stopColor="#285AEB" />
                    </radialGradient>
                  </defs>
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" stroke="url(#igGrad)" strokeWidth="2" />
                  <circle cx="12" cy="12" r="4" stroke="url(#igGrad)" strokeWidth="2" />
                  <circle cx="17.5" cy="6.5" r="1.25" fill="url(#igGrad)" />
                </svg>
              </a>
              <a
                href="https://www.youtube.com/@dreamcatcherstudios19"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="social-icon social-yt"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19.13C5.12 19.56 12 19.56 12 19.56s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.43z"
                    fill="#FF0000"
                  />
                  <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="#fff" />
                </svg>
              </a>
              <a
                href="https://in.linkedin.com/company/dreamcatcher-studios"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="social-icon social-li"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <rect x="1" y="1" width="22" height="22" rx="3" fill="#0A66C2" />
                  <path
                    d="M8 10v8M8 7v.01M12 18v-5a2 2 0 1 1 4 0v5M16 18v-5"
                    stroke="#fff"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="8" cy="7" r="1" fill="#fff" />
                  <rect x="6.5" y="10" width="3" height="8" rx="0.5" fill="#fff" />
                </svg>
              </a>
              <a
                href="https://www.facebook.com/dreamcatcherstudios07"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="social-icon social-fb"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <rect x="1" y="1" width="22" height="22" rx="3" fill="#1877F2" />
                  <path
                    d="M16.5 3.5H14c-1.66 0-3 1.34-3 3v2h-2v3h2v7h3v-7h2.5l.5-3H14v-2c0-.55.45-1 1-1h1.5V3.5z"
                    fill="#fff"
                  />
                </svg>
              </a>
                </div>
              </div>
              <p className="address-text">
                3rd Floor, Dreamcatcher Studios, D-82, Sector 6,<br />
                Noida, Uttar Pradesh 201301
              </p>
              <a className="contact-email" href={`mailto:${ENQUIRY_RECIPIENT_EMAIL}`}>
                {ENQUIRY_RECIPIENT_EMAIL}
              </a>
            </div>
            <div className="map-embed">
              <iframe
                title="Dreamcatcher Studios Location"
                src="https://www.google.com/maps?q=3rd+Floor,+Dreamcatcher+Studios,+D-82,+Sector+6,+Noida,+Uttar+Pradesh+201301&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0, borderRadius: "12px" }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* FOOTER */
function Footer({ onOpenWork }) {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-col footer-brand-col">
          <SmartImg alt="Dreamcatcher Studios Logo" className="footer-logo" name="footer-logo"/>
          <p className="footer-copy">
            &copy; {new Date().getFullYear()} Dreamcatcher Studios.<br />All rights reserved.
          </p>
        </div>
        <div className="footer-links-group">
          <div className="footer-col footer-quick-links">
            <h4>Quick Links</h4>
            <a href="#hero">Home</a>
            <a
              href="#work-gallery"
              onClick={(event) => {
                event.preventDefault();
                onOpenWork();
              }}
            >
              Our Work
            </a>
            <a href="#services">Services</a>
            <a href="#case-studies">Gallery</a>
            <a href="#about">About</a>
            <a href="#team">Team</a>
            <a href="#contact">Contact</a>
          </div>
          <div className="footer-col">
            <h4>Services</h4>
            <a href="#services">Projection Mapping</a>
            <a href="#services">Brand Experiences</a>
            <a href="#services">Immersive Installations</a>
            <a href="#services">Content Production</a>
          </div>
          <div className="footer-col">
            <h4>Location</h4>
            <p>
              3rd Floor, Dreamcatcher Studios<br />
              D-82, Sector 6<br />
              Noida, Uttar Pradesh 201301
            </p>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="footer-bottom-inner">
          <span>Designed with passion by Dreamcatcher Studios</span>
        </div>
      </div>
    </footer>
  );
}

/* ============================================================================
   EXACT 3D VINTAGE PROJECTOR MATCHING REFERENCE IMAGE
   - Extruded metallic reels with 6 circular cutout holes
   - Silver-trimmed rectangular body + top warm highlight
   - Side control box with dial, buttons & left handle tube
   - Front square stepped matte-box lens hood
   - Lower pedestal disc base + angled rod
   ============================================================================ */
function PerforatedReel3D({ position, speed = 1.6, scale = 1 }) {
  const reelRef = useRef();

  // Create a 3D extruded reel face with 6 circular cutout holes
  const reelGeometry = useMemo(() => {
    const outerRadius = 0.82;
    const shape = new THREE.Shape();
    shape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);

    // Center hub hole
    const centerHole = new THREE.Path();
    centerHole.absarc(0, 0, 0.16, 0, Math.PI * 2, true);
    shape.holes.push(centerHole);

    // 6 circular cutouts around the reel face
    const holeCount = 6;
    const holeRingRadius = 0.48;
    const holeRadius = 0.19;
    for (let i = 0; i < holeCount; i++) {
      const angle = (i / holeCount) * Math.PI * 2;
      const hx = Math.cos(angle) * holeRingRadius;
      const hy = Math.sin(angle) * holeRingRadius;
      const hole = new THREE.Path();
      hole.absarc(hx, hy, holeRadius, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 3,
      curveSegments: 32,
    });
  }, []);

  useFrame((_, delta) => {
    if (reelRef.current) {
      reelRef.current.rotation.z -= delta * speed;
    }
  });

  return (
    <group position={position} scale={scale} ref={reelRef}>
      {/* Front Perforated Brushed-Silver Flange */}
      <mesh geometry={reelGeometry} position={[0, 0, 0.07]}>
        <meshStandardMaterial color="#b8b0a4" metalness={0.88} roughness={0.28} />
      </mesh>

      {/* Back Perforated Brushed-Silver Flange */}
      <mesh geometry={reelGeometry} position={[0, 0, -0.11]}>
        <meshStandardMaterial color="#9e9589" metalness={0.88} roughness={0.32} />
      </mesh>

      {/* Outer Thick Metallic Rim */}
      <mesh position={[0, 0, 0.09]}>
        <torusGeometry args={[0.82, 0.035, 16, 48]} />
        <meshStandardMaterial color="#d0c8bc" metalness={0.92} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0, -0.09]}>
        <torusGeometry args={[0.82, 0.035, 16, 48]} />
        <meshStandardMaterial color="#b0a79b" metalness={0.92} roughness={0.25} />
      </mesh>

      {/* Warm Amber/Copper Film Spool Core Inside the Reel */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.56, 0.56, 0.14, 36]} />
        <meshStandardMaterial
          color="#5a3214"
          emissive="#3d1e05"
          emissiveIntensity={0.6}
          metalness={0.4}
          roughness={0.5}
        />
      </mesh>

      {/* Center Metallic Spindle Cap */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.17, 0.17, 0.24, 24]} />
        <meshStandardMaterial color="#c8c0b4" metalness={0.95} roughness={0.2} />
      </mesh>
    </group>
  );
}

function Projector3DScene() {
  const groupRef = useRef();
  const modelRef = useRef();
  const coolFillRef = useRef();
  const { size } = useThree();
  const isMobile = size.width <= 768;
  const baseY = isMobile ? -0.62 : -0.38;

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      // Subtle breathing motion while keeping the exact reference angle locked
      groupRef.current.position.y = baseY + Math.sin(t * 1.2) * 0.012;
    }
    if (coolFillRef.current) {
      coolFillRef.current.intensity = 2.1 + Math.sin(t * 1.4) * 0.35;
    }
  });

  useEffect(() => {
    modelRef.current?.traverse((object) => {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
  }, []);

  return (
    <group
      ref={groupRef}
      position={[isMobile ? 0 : -1.25, baseY, 0.65]}
      rotation={[0.04, 0.42, -0.02]}
      scale={isMobile ? 0.38 : 0.58}
    >
      {/* Warm Golden Rim & Top Key Lights Matching Reference Highlights */}
      <ambientLight intensity={0.48} color="#ffdfc2" />
      <spotLight
        position={[-0.4, 3.2, 1.2]}
        intensity={24}
        angle={0.65}
        penumbra={0.7}
        color="#ffdf9e"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0002}
      />
      <pointLight position={[3.5, 0.5, 1.5]} intensity={5.2} distance={10} color="#ffd28a" />
      <pointLight position={[-0.2, -1.35, 0.8]} intensity={4.2} distance={4} color="#ffae42" />
      <pointLight
        ref={coolFillRef}
        position={[2.6, 1.1, 2.4]}
        intensity={2.1}
        distance={7}
        color="#a9d8ff"
      />
      <pointLight position={[-2.8, 1.8, -1.5]} intensity={3.2} distance={7} color="#ffbd72" />
      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#ffe4bd"
          position={[0, 4, -3]}
          scale={[5, 2.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#b5d9ff"
          position={[-4, 1, 2]}
          scale={[1, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2}
          color="#ffb85e"
          position={[4, -1, -2]}
          scale={[1, 3, 1]}
        />
      </Environment>
      <ContactShadows
        position={[0, -1.48, 0.05]}
        scale={4.2}
        opacity={0.34}
        blur={2.6}
        far={2.5}
        color="#b87935"
      />

      {/* 1. MAIN RECTANGULAR PROJECTOR BODY WITH SILVER TRIM */}
      <group position={[0, 0, 0]} ref={modelRef}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.65, 1.02, 0.72]} />
          <meshStandardMaterial color="#efe5d2" metalness={0.28} roughness={0.42} />
        </mesh>

        {/* Bright Metallic Silver Beveled Trim Frame */}
        <mesh position={[0, 0, 0.365]}>
          <boxGeometry args={[1.68, 1.05, 0.02]} />
          <meshStandardMaterial color="#8c8478" metalness={0.92} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0, 0.38]}>
          <boxGeometry args={[1.6, 0.97, 0.015]} />
          <meshStandardMaterial color="#d9c9ad" metalness={0.35} roughness={0.48} />
        </mesh>

        {/* Top Specular Highlight Plate */}
        <mesh position={[-0.15, 0.525, 0]}>
          <boxGeometry args={[1.55, 0.02, 0.68]} />
          <meshStandardMaterial color="#e8d8b8" metalness={0.96} roughness={0.12} />
        </mesh>

        {/* 2. PROTRUDING SIDE CONTROL BOX, DIAL, BUTTONS & HANDLE TUBE */}
        <group position={[0.18, -0.02, 0.48]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.52, 0.68, 0.24]} />
            <meshStandardMaterial color="#e8dcc7" metalness={0.28} roughness={0.42} />
          </mesh>

          <mesh position={[0.14, 0.1, 0.13]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.04, 24]} />
            <meshStandardMaterial color="#9e9486" metalness={0.9} roughness={0.25} />
          </mesh>
          <mesh position={[0.14, 0.1, 0.15]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.03, 20]} />
            <meshStandardMaterial color="#9a7043" metalness={0.62} roughness={0.38} />
          </mesh>

          <mesh position={[0.09, -0.1, 0.13]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.028, 0.028, 0.04, 16]} />
            <meshStandardMaterial color="#b8afa0" metalness={0.95} roughness={0.2} />
          </mesh>
          <mesh position={[0.19, -0.1, 0.13]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.028, 0.028, 0.04, 16]} />
            <meshStandardMaterial color="#b8afa0" metalness={0.95} roughness={0.2} />
          </mesh>

          <mesh position={[-0.42, 0.02, 0.04]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.075, 0.09, 0.52, 24]} />
            <meshStandardMaterial color="#cdbb9d" metalness={0.55} roughness={0.38} />
          </mesh>
        </group>

        {/* 3. STEPPED SQUARE MATTE-BOX LENS HOOD AT THE FRONT */}
        <group position={[0.98, 0.02, 0]}>
          <mesh position={[-0.06, -0.02, 0.12]} rotation={[0, 0, -Math.PI / 2]}>
            <cylinderGeometry args={[0.12, 0.14, 0.32, 24]} />
            <meshStandardMaterial color="#d8c8ae" metalness={0.72} roughness={0.34} />
          </mesh>

          <mesh position={[0.12, 0.06, -0.05]}>
            <boxGeometry args={[0.28, 0.56, 0.56]} />
            <meshStandardMaterial color="#e8ddca" metalness={0.42} roughness={0.4} />
          </mesh>
          <mesh position={[0.26, 0.06, -0.05]}>
            <boxGeometry args={[0.08, 0.64, 0.64]} />
            <meshStandardMaterial color="#f4ead8" metalness={0.48} roughness={0.34} />
          </mesh>

          <pointLight position={[0.35, 0.0, 0.0]} intensity={5.0} distance={6} color="#ffda8e" />
        </group>

        {/* 4. SUPPORT ARMS & TWO PERFORATED SILVER FILM REELS ON TOP */}
        <mesh position={[-0.48, 0.72, 0]} rotation={[0, 0, 0.22]}>
          <boxGeometry args={[0.12, 0.65, 0.08]} />
          <meshStandardMaterial color="#d7c7ad" metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh position={[0.38, 0.72, 0]} rotation={[0, 0, 0.15]}>
          <boxGeometry args={[0.12, 0.65, 0.08]} />
          <meshStandardMaterial color="#d7c7ad" metalness={0.78} roughness={0.28} />
        </mesh>

        {/* Rear/Left Perforated Reel */}
        <PerforatedReel3D position={[-0.58, 1.38, 0.06]} scale={0.96} speed={1.5} />

        {/* Front/Right Perforated Reel */}
        <PerforatedReel3D position={[0.42, 1.34, -0.04]} scale={0.88} speed={1.5} />

        {/* 5. BOTTOM PEDESTAL DISC BASE & ANGLED TILT ROD */}
        <group position={[-0.12, -0.78, 0]}>
          <mesh position={[0, 0.18, 0]}>
            <cylinderGeometry args={[0.18, 0.22, 0.28, 24]} />
            <meshStandardMaterial color="#d4c3a7" metalness={0.7} roughness={0.36} />
          </mesh>

          <mesh position={[-0.22, -0.02, 0.28]} rotation={[0.25, 0, -0.52]}>
            <cylinderGeometry args={[0.022, 0.022, 0.75, 16]} />
            <meshStandardMaterial color="#8c8275" metalness={0.92} roughness={0.22} />
          </mesh>

          <mesh position={[0, -0.16, 0]}>
            <cylinderGeometry args={[0.68, 0.72, 0.22, 40]} />
            <meshStandardMaterial color="#e6d7bf" metalness={0.8} roughness={0.32} />
          </mesh>
          <mesh position={[0, -0.26, 0]}>
            <cylinderGeometry args={[0.73, 0.73, 0.04, 40]} />
            <meshStandardMaterial color="#d4a056" metalness={0.95} roughness={0.18} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function LoadingScreen({ onFinish }) {
  const loaderRef = useRef();
  const finishedRef = useRef(false);
  const progressTimerRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const finishLoading = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    window.clearInterval(progressTimerRef.current);
    setProgress(100);
    gsap.to(loaderRef.current, {
      opacity: 0,
      duration: 0.75,
      ease: "power2.inOut",
      onComplete: onFinish,
    });
  }, [onFinish]);

  useEffect(() => {
    const loaderElement = loaderRef.current;
    const minimumDisplayTime = 1000;
    const startedAt = performance.now();
    let isCancelled = false;
    let finishTimeout;
    const loadFailsafe = window.setTimeout(finishLoading, 15000);
    progressTimerRef.current = window.setInterval(() => {
      setProgress((current) => Math.min(90, current + Math.random() * 12 + 3));
    }, 120);
    const finishWhenReady = async () => {
      if (document.fonts?.ready) await document.fonts.ready;
      if (isCancelled) return;
      const remainingTime = Math.max(0, minimumDisplayTime - (performance.now() - startedAt));
      finishTimeout = window.setTimeout(finishLoading, remainingTime);
    };
    const handlePageLoad = () => {
      void finishWhenReady();
    };

    if (document.readyState === "complete") {
      handlePageLoad();
    } else {
      window.addEventListener("load", handlePageLoad, { once: true });
    }

    return () => {
      isCancelled = true;
      window.removeEventListener("load", handlePageLoad);
      window.clearTimeout(finishTimeout);
      window.clearTimeout(loadFailsafe);
      window.clearInterval(progressTimerRef.current);
      gsap.killTweensOf(loaderElement);
    };
  }, [finishLoading]);

  return (
    <div className="loader-screen" ref={loaderRef} role="status" aria-label="Loading Dreamcatcher Studios">
      <div className="loader-content">
        <div className="loader-reels" aria-hidden="true">
          <svg className="loader-reel loader-reel-big" viewBox="0 0 120 120" fill="none" aria-hidden="true">
            <circle cx="60" cy="60" r="56" stroke="rgba(255,140,0,0.3)" strokeWidth="2" />
            <circle cx="60" cy="60" r="56" stroke="url(#loaderReelGradientBig)" strokeWidth="3" strokeDasharray="8 12" />
            <circle cx="60" cy="60" r="12" fill="rgba(255,140,0,0.15)" stroke="#FF8C00" strokeWidth="1.5" />
            <circle cx="60" cy="26" r="10" fill="rgba(255,140,0,0.08)" stroke="rgba(255,140,0,0.4)" strokeWidth="1.5" />
            <circle cx="89" cy="43" r="10" fill="rgba(255,140,0,0.08)" stroke="rgba(255,140,0,0.4)" strokeWidth="1.5" />
            <circle cx="89" cy="77" r="10" fill="rgba(255,140,0,0.08)" stroke="rgba(255,140,0,0.4)" strokeWidth="1.5" />
            <circle cx="60" cy="94" r="10" fill="rgba(255,140,0,0.08)" stroke="rgba(255,140,0,0.4)" strokeWidth="1.5" />
            <circle cx="31" cy="77" r="10" fill="rgba(255,140,0,0.08)" stroke="rgba(255,140,0,0.4)" strokeWidth="1.5" />
            <circle cx="31" cy="43" r="10" fill="rgba(255,140,0,0.08)" stroke="rgba(255,140,0,0.4)" strokeWidth="1.5" />
            <defs>
              <linearGradient id="loaderReelGradientBig" x1="0" y1="0" x2="120" y2="120">
                <stop stopColor="#FF8C00" />
                <stop offset="1" stopColor="#FFB347" />
              </linearGradient>
            </defs>
          </svg>
          <svg className="loader-reel loader-reel-small" viewBox="0 0 120 120" fill="none" aria-hidden="true">
            <circle cx="60" cy="60" r="56" stroke="rgba(255,140,0,0.3)" strokeWidth="2" />
            <circle cx="60" cy="60" r="56" stroke="url(#loaderReelGradientSmall)" strokeWidth="3" strokeDasharray="8 12" />
            <circle cx="60" cy="60" r="12" fill="rgba(255,140,0,0.15)" stroke="#FF8C00" strokeWidth="1.5" />
            <circle cx="60" cy="26" r="10" fill="rgba(255,140,0,0.08)" stroke="rgba(255,140,0,0.4)" strokeWidth="1.5" />
            <circle cx="89" cy="43" r="10" fill="rgba(255,140,0,0.08)" stroke="rgba(255,140,0,0.4)" strokeWidth="1.5" />
            <circle cx="89" cy="77" r="10" fill="rgba(255,140,0,0.08)" stroke="rgba(255,140,0,0.4)" strokeWidth="1.5" />
            <circle cx="60" cy="94" r="10" fill="rgba(255,140,0,0.08)" stroke="rgba(255,140,0,0.4)" strokeWidth="1.5" />
            <circle cx="31" cy="77" r="10" fill="rgba(255,140,0,0.08)" stroke="rgba(255,140,0,0.4)" strokeWidth="1.5" />
            <circle cx="31" cy="43" r="10" fill="rgba(255,140,0,0.08)" stroke="rgba(255,140,0,0.4)" strokeWidth="1.5" />
            <defs>
              <linearGradient id="loaderReelGradientSmall" x1="0" y1="0" x2="120" y2="120">
                <stop stopColor="#FF8C00" />
                <stop offset="1" stopColor="#FFB347" />
              </linearGradient>
            </defs>
          </svg>
          <div className="loader-film-strip">
            {Array.from({ length: 6 }, (_, index) => (
              <span className="film-cell" key={index} />
            ))}
          </div>
          <span className="loader-loading-label">Loading...</span>
        </div>
        <div
          className="loader-bar-track"
          role="progressbar"
          aria-label="Page loading progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
        >
          <div className="loader-bar-fill" style={{ width: `${progress}%` }} />
        </div>
        <span className="loader-percent">{Math.round(progress)}%</span>
      </div>
    </div>
  );
}

/* MAIN APP */
export default function App() {
  const requestedCaseStudyId = new URLSearchParams(window.location.search).get("case-study");
  const directCaseStudyId = caseStudies.find((caseStudy) => caseStudy.id === requestedCaseStudyId)?.id ?? null;
  const [loading, setLoading] = useState(directCaseStudyId === null);
  const [currentPage, setCurrentPage] = useState("home");
  const [standaloneCaseStudyId, setStandaloneCaseStudyId] = useState(directCaseStudyId);
  const [activeCaseStudyId, setActiveCaseStudyId] = useState(directCaseStudyId ?? "river-of-light");
  const lenisRef = useRef(null);
  const returnToShowcaseRef = useRef(false);
  const returnToCaseStudySectionRef = useRef(false);

  const handleCloseStandaloneCaseStudy = (caseStudyId) => {
    setActiveCaseStudyId(caseStudyId);
    returnToCaseStudySectionRef.current = true;
    setStandaloneCaseStudyId(null);
  };
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenisRef.current = lenis;
    const updateScrollEffects = () => {
      ScrollTrigger.update();
      const scrollY = window.scrollY;
      const root = document.documentElement;
      root.style.setProperty("--sy", String(scrollY));
      root.style.setProperty("--bg-parallax-o1", `${scrollY * -0.12}px`);
      root.style.setProperty("--bg-parallax-o2", `${scrollY * -0.06}px`);
      root.style.setProperty("--bg-parallax-grid", `${scrollY * -0.05}px`);
    };

    updateScrollEffects();
    lenis.on("scroll", updateScrollEffects);
    window.addEventListener("scroll", updateScrollEffects, { passive: true });

    const updateLenis = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    const handleResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", updateScrollEffects);
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!loading) {
      const t = setTimeout(() => ScrollTrigger.refresh(), 200);
      return () => clearTimeout(t);
    }
  }, [loading, currentPage]);

  useEffect(() => {
    if (loading) return undefined;

    const revealTargets = document.querySelectorAll(
      ".immersive-app-shell #about, .immersive-app-shell .marquee-section, " +
      ".immersive-app-shell #services, .immersive-app-shell #case-studies, " +
      ".immersive-app-shell #work-gallery, " +
      ".immersive-app-shell #team, .immersive-app-shell #contact, " +
      ".immersive-app-shell .footer",
    );

    if (!("IntersectionObserver" in window)) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    revealTargets.forEach((target) => {
      target.classList.add("immersive-reveal");
      observer.observe(target);
    });

    return () => {
      observer.disconnect();
      revealTargets.forEach((target) => {
        target.classList.remove("immersive-reveal", "is-visible");
      });
    };
  }, [loading, currentPage, standaloneCaseStudyId]);

  useEffect(() => {
    if (standaloneCaseStudyId !== null || !returnToCaseStudySectionRef.current) return undefined;

    returnToCaseStudySectionRef.current = false;
    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        const showcase = document.getElementById("case-studies");
        if (!showcase) return;
        const targetY = showcase.getBoundingClientRect().top + window.scrollY;
        lenisRef.current?.scrollTo(targetY, { immediate: true, force: true });
        window.scrollTo({ top: targetY, left: 0, behavior: "auto" });
      });
    });

    return () => {
      cancelAnimationFrame(firstFrame);
      if (secondFrame) cancelAnimationFrame(secondFrame);
    };
  }, [standaloneCaseStudyId]);

  useEffect(() => {
    if (currentPage !== "home" || !returnToShowcaseRef.current) return undefined;

    returnToShowcaseRef.current = false;
    let secondFrame = 0;
    let finalScrollTimeout = 0;
    const scrollToExploreWork = () => {
        const exploreButton = document.querySelector(".light-showcase-gallery-cta");
        if (!exploreButton) return;

        const targetY = Math.max(
          0,
          exploreButton.getBoundingClientRect().top +
            window.scrollY -
            window.innerHeight * 0.38,
        );
        if (lenisRef.current) {
          lenisRef.current.scrollTo(targetY, { immediate: true, force: true });
        }
        window.scrollTo({ top: targetY, left: 0, behavior: "auto" });
      };

    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        scrollToExploreWork();
        finalScrollTimeout = window.setTimeout(scrollToExploreWork, 250);
      });
    });

    return () => {
      cancelAnimationFrame(firstFrame);
      if (secondFrame) cancelAnimationFrame(secondFrame);
      window.clearTimeout(finalScrollTimeout);
    };
  }, [currentPage]);

  useEffect(() => {
    const preventMediaContextMenu = (event) => {
      if (event.target instanceof Element && event.target.closest("img, video")) {
        event.preventDefault();
      }
    };

    document.addEventListener("contextmenu", preventMediaContextMenu);
    return () => document.removeEventListener("contextmenu", preventMediaContextMenu);
  }, []);

  const resetScrollTop = () => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    }
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;
  };

  const handleBackToHome = () => {
    returnToShowcaseRef.current = true;
    setCurrentPage("home");
  };

  const handleOpenWork = () => {
    const workGallery = document.getElementById("work-gallery");
    if (workGallery) {
      workGallery.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    ScrollTrigger.getAll().forEach((trigger) => trigger.kill(true));
    setCurrentPage("work");
    requestAnimationFrame(resetScrollTop);
  };

  return (
    <>
      {loading && <LoadingScreen onFinish={() => setLoading(false)} />}

      {!loading && (
        <div className="immersive-app-shell">
          <ImmersiveScene />
          <SiteBackground />
          {standaloneCaseStudyId ? (
            <LightArtShowcase
              key={`standalone-${standaloneCaseStudyId}`}
              lenisRef={lenisRef}
              initialCaseStudyId={standaloneCaseStudyId}
              standalone
              onCloseStandalone={handleCloseStandaloneCaseStudy}
            />
          ) : currentPage === "home" ? (
            <>
              <Navbar onOpenWork={handleOpenWork} />
              <Hero/>
              <WorkGallery id="work-gallery" inline />
              <Services/>
              <LightArtShowcase
                lenisRef={lenisRef}
                initialCaseStudyId={activeCaseStudyId}
              />
              <About/>
              <Team/>
              <Contact/>
              <Footer onOpenWork={handleOpenWork} />
            </>
          ) : currentPage === "work" ? (
            <WorkGallery onBack={handleBackToHome} />
          ) : null}
          {!standaloneCaseStudyId && <SecretStudioEntrance lenisRef={lenisRef} />}
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@200;300;400;500;600;700;800;900&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,500;1,600&display=swap');

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        ::selection {
          background: rgba(255,140,0,0.3);
          color: #fff;
        }

        :root {
          --page-gutter: clamp(16px, 2vw, 28px);
          --section-space: 72px;
          --panel-radius: 20px;
          --panel-border: rgba(255,255,255,0.09);
          --text-body: 15px;
          --text-small: 12px;
        }

        body {
          font-size: var(--text-body);
        }

        p, li, a, button, input, select, textarea {
          font-size: inherit;
        }

        section[id],
        .about-section,
        .services-section,
        .light-showcase-section,
        .process-section,
        .team-scroll-section,
        .contact-section {
          padding-top: clamp(52px, 7vw, 78px);
          padding-bottom: clamp(52px, 7vw, 78px);
        }

        .section-label {
          font-size: 10px;
          letter-spacing: 0.24em;
        }

        .section-heading,
        .about-heading,
        .contact-heading,
        .work-heading,
        .services-heading,
        .team-heading {
          font-size: clamp(2.4rem, 3.4vw, 3.7rem);
          line-height: 1.05;
          margin-bottom: 14px;
        }

        html { scroll-behavior: initial; }
        html.lenis, html.lenis body { height: auto; }
        .lenis.lenis-smooth { scroll-behavior: auto !important; }
        .lenis.lenis-smooth [data-lenis-prevent] { overscroll-behavior: contain; }

        body {
          background: #121212;
          color: #fff;
          font-family: 'Inter', -apple-system, sans-serif;
          overflow-x: hidden;
          -webkit-font-smoothing: antialiased;
        }

        img,
        video,
        iframe {
          max-width: 100%;
        }

        /* NAVBAR */
        .nav {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          z-index: 1000;
          padding: 24px var(--page-gutter);
          transition: all 0.6s cubic-bezier(0.16,1,0.3,1);
        }

        .nav-scrolled {
          padding: 16px var(--page-gutter);
          background: rgba(18,18,18,0.92);
          backdrop-filter: blur(30px) saturate(1.5);
          -webkit-backdrop-filter: blur(30px) saturate(1.5);
          border-bottom: 1px solid rgba(255,255,255,0.04);
        }

        .nav-container {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .nav-brand {
          font-size: 18px;
          font-weight: 600;
          color: #FF8C00;
          text-decoration: none;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          transition: opacity 0.3s ease;
        }

        .nav-brand:hover { opacity: 0.8; }

        .nav-links {
          display: flex;
          gap: 42px;
        }

        .nav-links a {
          color: rgba(255,255,255,0.6);
          text-decoration: none;
          font-size: 13px;
          font-weight: 400;
          letter-spacing: 2px;
          text-transform: uppercase;
          transition: color 0.4s ease;
          position: relative;
        }

        .nav-links a:hover { color: #fff; }

        .nav-toggle {
          display: none;
          flex-direction: column;
          gap: 5px;
          background: none;
          border: none;
          cursor: pointer;
          padding: 4px;
          z-index: 1001;
        }

        .nav-toggle span {
          display: block;
          width: 24px;
          height: 2px;
          background: #fff;
          border-radius: 2px;
          transition: all 0.3s ease;
        }

        .nav-toggle.active span:nth-child(1) { transform: rotate(45deg) translate(5px, 5px); }
        .nav-toggle.active span:nth-child(2) { opacity: 0; }
        .nav-toggle.active span:nth-child(3) { transform: rotate(-45deg) translate(5px, -5px); }

        /* HERO */
        .hero {
          height: 100vh;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          position: relative;
          padding: 0 var(--page-gutter);
          padding-top: 80px;
          min-height: 100vh;
          z-index: 1;
          transition: opacity 0.25s ease-out;
          will-change: opacity;
        }

        .hero-video-wrap {
          position: fixed;
          inset: 0;
          z-index: -1;
          overflow: hidden;
          perspective: 1200px;
          transform-style: preserve-3d;
          pointer-events: none;
          transition: opacity 0.18s ease-out;
          will-change: opacity;
          background: #121212;
        }

        .hero-video-wrap::after {
          content: '';
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: radial-gradient(circle at 50% 46%, transparent 28%, rgba(0,0,0,0.35) 100%);
        }

        .hero-bg-video {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transform: translate3d(0, 0, 0) scale(1.08);
          animation: heroBackgroundDepth 18s ease-in-out infinite alternate;
        }

        @keyframes heroBackgroundDepth {
          from { transform: translate3d(-0.6%, 0.3%, 0) scale(1.08); }
          to { transform: translate3d(0.6%, -0.3%, 0) scale(1.12); }
        }

        /* SECTION LABELS & HEADINGS */
        .section-label {
          display: inline-block;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 4px;
          text-transform: uppercase;
          color: #FF8C00;
          margin-bottom: 8px;
          position: relative;
          padding-left: 36px;
        }

        .section-label::before {
          content: '';
          position: absolute;
          left: 0;
          top: 50%;
          width: 24px;
          height: 1px;
          background: #FF8C00;
        }

        .section-heading,
        .about-heading,
        .contact-heading,
        .work-heading,
        .services-heading,
        .team-heading {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 54px;
          font-style: italic;
          font-weight: 500;
          letter-spacing: -0.8px;
          line-height: 1.05;
          margin-bottom: 20px;
          color: #f4efe4;
          text-shadow: 0 3px 12px rgba(0,0,0,0.18);
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-bottom: 20px;
        }

        /* ABOUT */
        .about-section {
          padding: 72px var(--page-gutter) 84px;
          width: 100%;
        }

        .about-inner {
          display: grid;
          grid-template-columns: minmax(0, 0.82fr) minmax(0, 1.18fr);
          gap: clamp(20px, 3vw, 48px);
          align-items: center;
          width: 100%;
        }

        .about-copy { max-width: none; }
        .about-heading { font-size: 52px; line-height: 1.1; margin-bottom: 30px; }

        .about-text {
          font-size: 15px;
          font-weight: 300;
          line-height: 1.8;
          color: rgba(255,255,255,0.62);
          max-width: none;
          margin-bottom: 18px;
        }

        .about-work-showcase {
          width: 100%;
          justify-self: end;
          align-self: start;
          padding-top: 8px;
        }

        .about-work-feature {
          width: 100%;
          aspect-ratio: 16 / 10;
          overflow: hidden;
          background: #141312;
          border: 1px solid rgba(255,255,255,0.18);
        }

        .about-work-feature img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: filter 0.35s ease;
        }

        .about-work-feature img:hover {
          filter: brightness(1.14);
        }

        /* IMAGE MARQUEE */
        .marquee-section {
          padding: 52px 0 30px;
          overflow: hidden;
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 30px;
          perspective: 1200px;
        }

        .marquee-item-label i {
          width: 3px;
          height: 3px;
          flex: 0 0 3px;
          border-radius: 50%;
          background: #f0a84a;
        }

        .marquee-fade-left,
        .marquee-fade-right {
          position: absolute;
          top: 0;
          bottom: 0;
          width: 200px;
          z-index: 2;
          pointer-events: none;
        }

        .marquee-fade-left { left: 0; background: linear-gradient(to right, #121212 0%, transparent 100%); }
        .marquee-fade-right { right: 0; background: linear-gradient(to left, #121212 0%, transparent 100%); }

        .marquee-track {
          display: flex;
          align-items: center;
          gap: 24px;
          width: max-content;
          padding: 14px 0;
          transform-style: preserve-3d;
        }
        .marquee-left { animation: marqueeLeft 40s linear infinite; }
        .marquee-right { animation: marqueeRight 45s linear infinite; }
        .marquee-section:hover .marquee-track { animation-play-state: paused; }

        @keyframes marqueeLeft {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }

        @keyframes marqueeRight {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0); }
        }

        .marquee-item {
          flex-shrink: 0;
          width: 340px;
          height: 225px;
          border: 1px solid rgba(255,255,255,0.22);
          border-radius: 16px;
          overflow: hidden;
          position: relative;
          background: #171513;
          box-shadow: 0 22px 54px rgba(0,0,0,0.42), 0 0 0 1px rgba(240,168,74,0.08);
          transition: border-color 0.35s ease, box-shadow 0.35s ease, transform 0.45s cubic-bezier(0.2,0.8,0.2,1);
        }

        .marquee-item:hover {
          z-index: 3;
          border-color: rgba(240,168,74,0.75);
          box-shadow: 0 32px 75px rgba(0,0,0,0.56), 0 0 34px rgba(240,168,74,0.18);
          transform: scale(1.035) translateY(-4px);
          animation-play-state: paused;
        }

        .marquee-item::after {
          position: absolute;
          inset: 0;
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: inherit;
          background: linear-gradient(145deg, rgba(255,255,255,0.1), transparent 28%, transparent 68%, rgba(240,168,74,0.14));
          content: "";
          pointer-events: none;
        }

        .marquee-item img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          filter: saturate(0.82) contrast(1.06) brightness(0.78);
          transition: transform 0.7s ease, filter 0.45s ease;
        }

        .marquee-item:hover img {
          transform: scale(1.08);
          filter: saturate(1.05) contrast(1.04) brightness(0.96);
        }

        .marquee-item-index {
          position: absolute;
          z-index: 1;
          top: 14px;
          left: 16px;
          color: #f0a84a;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-shadow: 0 2px 8px rgba(0,0,0,0.6);
        }

        .marquee-item-label {
          position: absolute;
          z-index: 1;
          right: 12px;
          bottom: 12px;
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 8px 10px;
          border: 1px solid rgba(255,255,255,0.16);
          border-radius: 999px;
          background: rgba(10,10,10,0.48);
          color: rgba(255,255,255,0.84);
          font-size: 0.48rem;
          font-weight: 600;
          letter-spacing: 0.12em;
          backdrop-filter: blur(10px);
        }

        /* FEATURED PROJECT / WORK JOURNEY */
        .feature-work-section {
          position: relative;
          isolation: isolate;
          height: clamp(560px, calc(100svh - 56px), 900px);
          min-height: 560px;
          overflow: hidden;
          background: #03070a;
          color: #f4f1eb;
        }

        .feature-work-background,
        .feature-work-shade {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
        }

        .feature-work-background {
          z-index: -2;
          display: block;
          object-fit: cover;
          object-position: center 68%;
          filter: saturate(1.12) contrast(1.08) brightness(0.78);
          transform: scale(1.025);
        }

        .feature-work-shade {
          z-index: -1;
          background:
            linear-gradient(90deg, rgba(3, 7, 10, 0.96) 0%, rgba(3, 7, 10, 0.8) 26%, rgba(3, 7, 10, 0.24) 55%, rgba(3, 7, 10, 0.05) 100%),
            linear-gradient(0deg, rgba(2, 5, 7, 0.98) 0%, rgba(2, 5, 7, 0.72) 18%, transparent 48%);
        }

        .feature-work-topbar {
          position: absolute;
          z-index: 2;
          top: 72px;
          left: var(--page-gutter);
          right: var(--page-gutter);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          padding-bottom: 12px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.15);
        }

        .feature-work-eyebrow {
          display: flex;
          align-items: center;
          gap: 15px;
          color: rgba(255, 255, 255, 0.7);
          font-size: 9px;
          letter-spacing: 0.28em;
        }

        .feature-work-eyebrow span:first-child { color: #f0a84a; }
        .feature-work-eyebrow-rule { width: 34px; height: 1px; background: rgba(255,255,255,0.34); }

        .feature-work-all {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          padding: 0;
          border: 0;
          background: transparent;
          color: #f2eee7;
          font-size: 9px;
          letter-spacing: 0.2em;
          cursor: pointer;
          transition: color 0.25s ease;
        }

        .feature-work-all:hover { color: #f0a84a; }
        .feature-work-all span { font-size: 16px; color: #f0a84a; }

        .feature-work-copy {
          position: absolute;
          z-index: 2;
          top: 19%;
          left: clamp(var(--page-gutter), 4vw, 64px);
          width: min(440px, 42vw);
        }

        .feature-work-index {
          display: block;
          margin-bottom: 10px;
          color: rgba(255,255,255,0.56);
          font-size: 9px;
          letter-spacing: 0.28em;
        }

        .feature-work-copy h2 {
          margin: 0;
          color: rgba(245, 244, 240, 0.88);
          font-size: clamp(2.45rem, 4.5vw, 4.8rem);
          font-weight: 300;
          letter-spacing: -0.075em;
          line-height: 0.78;
          text-transform: uppercase;
          text-shadow: 0 5px 28px rgba(0,0,0,0.45);
        }

        .feature-work-copy h2 em {
          color: #fff;
          font-style: normal;
          font-weight: 600;
          text-shadow: 0 0 20px rgba(255,255,255,0.28);
        }

        .feature-work-description {
          max-width: 330px;
          margin: 10px 0;
          color: rgba(255,255,255,0.76);
          font-size: 11px;
          font-weight: 300;
          line-height: 1.55;
        }

        .feature-work-facts {
          display: grid;
          gap: 4px;
          margin: 0;
          max-width: 330px;
        }

        .feature-work-facts div {
          display: grid;
          grid-template-columns: 92px 1fr;
          align-items: baseline;
          gap: 12px;
        }

        .feature-work-facts dt {
          color: rgba(255,255,255,0.4);
          font-size: 8px;
          letter-spacing: 0.22em;
        }

        .feature-work-facts dd {
          margin: 0;
          color: rgba(255,255,255,0.82);
          font-size: 10px;
          letter-spacing: 0.03em;
        }

        .feature-work-film {
          display: inline-flex;
          align-items: center;
          gap: 13px;
          margin-top: 12px;
          padding: 0;
          border: 0;
          background: transparent;
          color: #fff;
          font-size: 8px;
          letter-spacing: 0.2em;
          cursor: pointer;
        }

        .feature-work-play {
          display: grid;
          width: 35px;
          height: 35px;
          place-items: center;
          padding-left: 2px;
          border: 1px solid rgba(255,255,255,0.72);
          border-radius: 50%;
          font-size: 10px;
          transition: background 0.25s ease, color 0.25s ease, border-color 0.25s ease;
        }

        .feature-work-film:hover .feature-work-play {
          border-color: #f0a84a;
          background: #f0a84a;
          color: #090b0d;
        }

        .feature-work-side-note {
          position: absolute;
          z-index: 2;
          top: 22%;
          right: clamp(28px, 4.2vw, 68px);
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding-left: 12px;
          border-left: 1px solid rgba(255,255,255,0.4);
          color: rgba(255,255,255,0.55);
          font-size: 8px;
          letter-spacing: 0.2em;
        }

        .feature-work-side-note i { width: 24px; height: 1px; margin-top: 5px; background: #f0a84a; }

        .feature-work-journey {
          position: absolute;
          z-index: 2;
          left: clamp(28px, 5.5vw, 88px);
          right: clamp(28px, 5.5vw, 88px);
          bottom: 17px;
        }

        .feature-work-journey-heading,
        .feature-work-journey-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          color: rgba(255,255,255,0.64);
          font-size: 8px;
          letter-spacing: 0.18em;
        }

        .feature-work-journey-heading {
          padding-bottom: 8px;
          border-bottom: 1px solid rgba(255,255,255,0.2);
        }

        .feature-work-journey-heading span:last-child { color: #f0a84a; text-align: right; }

        .feature-work-timeline {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: clamp(10px, 2.2vw, 32px);
          padding: 8px 0 10px;
        }

        .feature-work-stage {
          min-width: 0;
          padding: 0;
          border: 0;
          background: transparent;
          color: rgba(255,255,255,0.55);
          text-align: left;
          cursor: pointer;
        }

        .feature-work-stage-label {
          display: flex;
          align-items: center;
          gap: 9px;
          min-height: 15px;
          margin-bottom: 5px;
          font-size: 8px;
          letter-spacing: 0.14em;
          white-space: nowrap;
        }

        .feature-work-stage-label span:first-child { color: rgba(255,255,255,0.44); }
        .feature-work-stage-label span:last-child { overflow: hidden; text-overflow: ellipsis; }

        .feature-work-stage-image {
          display: block;
          height: clamp(42px, 5.8vw, 64px);
          overflow: hidden;
          border: 1px solid rgba(255,255,255,0.16);
          background: rgba(255,255,255,0.05);
          transition: border-color 0.25s ease, transform 0.25s ease;
        }

        .feature-work-stage-image img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          filter: saturate(0.76) brightness(0.68);
          transition: filter 0.25s ease, transform 0.45s ease;
        }

        .feature-work-stage:hover .feature-work-stage-image,
        .feature-work-stage.is-active .feature-work-stage-image {
          border-color: #f0a84a;
          transform: translateY(-2px);
        }

        .feature-work-stage:hover .feature-work-stage-image img,
        .feature-work-stage.is-active .feature-work-stage-image img {
          filter: saturate(1.05) brightness(0.95);
          transform: scale(1.04);
        }

        .feature-work-stage.is-active .feature-work-stage-label { color: #fff; }
        .feature-work-stage.is-active .feature-work-stage-label span:first-child { color: #f0a84a; }

        .feature-work-journey-footer { color: rgba(255,255,255,0.38); font-size: 7px; }

        .feature-work-scroll-cue { display: inline-flex; align-items: center; gap: 8px; color: rgba(255,255,255,0.7); }
        .feature-work-scroll-cue i { width: 5px; height: 5px; border-radius: 50%; background: #f0a84a; box-shadow: 0 0 10px #f0a84a; }

        .feature-work-video-modal { z-index: 10001; }

        .feature-work-video-close {
          position: absolute;
          top: 24px;
          right: 28px;
          border: 0;
          background: none;
          color: #fff;
          font-size: 36px;
          cursor: pointer;
        }

        /* WORK GALLERY PAGE */
        .work-gallery-page {
          position: relative;
          isolation: isolate;
          min-height: 100vh;
          padding: 34px var(--page-gutter) 80px;
          overflow: hidden;
          background:
            radial-gradient(ellipse at 86% 9%, rgba(116, 52, 23, 0.2), transparent 34%),
            radial-gradient(ellipse at 5% 46%, rgba(26, 63, 91, 0.14), transparent 31%),
            linear-gradient(145deg, #12100f, #090a0b 52%, #11100e);
          color: #f5f0e8;
        }

        .work-gallery-page::before,
        .work-gallery-page::after {
          position: absolute;
          inset: 0;
          z-index: -1;
          content: "";
          pointer-events: none;
        }

        .work-gallery-page::before {
          opacity: 0.22;
          background-image:
            linear-gradient(rgba(228, 194, 139, 0.07) 1px, transparent 1px),
            linear-gradient(90deg, rgba(228, 194, 139, 0.07) 1px, transparent 1px);
          background-size: 64px 64px;
          mask-image: linear-gradient(180deg, #000, transparent 78%);
        }

        .work-gallery-page::after {
          inset: 14px;
          border: 1px solid rgba(226, 190, 130, 0.07);
        }

        .work-gallery-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          max-width: 1680px;
          margin: 0 auto;
          padding-bottom: 22px;
          border-bottom: 1px solid rgba(228, 194, 139, 0.2);
        }

        .work-gallery-back {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 10px 0;
          border: 0;
          background: transparent;
          color: rgba(245, 240, 232, 0.7);
          font-size: 0.68rem;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          cursor: pointer;
          transition: color 0.25s ease, gap 0.25s ease;
        }

        .work-gallery-back:hover {
          gap: 15px;
          color: #f0c77b;
        }

        .work-gallery-index {
          color: rgba(245, 240, 232, 0.42);
          font-size: 0.58rem;
          letter-spacing: 0.2em;
        }

        .work-gallery-header {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(260px, 390px);
          align-items: end;
          gap: clamp(24px, 6vw, 88px);
          width: min(100%, 1680px);
          margin: 0 auto;
          padding: clamp(64px, 9vw, 128px) 0 clamp(44px, 6vw, 78px);
        }

        .work-gallery-header .section-label {
          grid-column: 1 / -1;
          margin: 0 0 -12px;
          color: #e5bf7c;
        }

        .work-gallery-header .section-label::before {
          background: #e5bf7c;
          box-shadow: 0 0 12px rgba(229, 191, 124, 0.65);
        }

        .work-gallery-header h1 {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(4.5rem, 12.5vw, 11rem);
          font-weight: 400;
          line-height: 0.72;
          letter-spacing: -0.095em;
          text-wrap: balance;
        }

        .work-gallery-header h1 em {
          color: #e5ad59;
          font-style: italic;
          font-weight: 400;
        }

        .work-gallery-header p {
          position: relative;
          max-width: 36ch;
          margin: 0 0 4px;
          padding: 4px 0 4px 22px;
          border-left: 1px solid rgba(229, 173, 89, 0.58);
          color: rgba(245, 240, 232, 0.64);
          font-size: clamp(0.82rem, 1vw, 0.95rem);
          line-height: 1.85;
        }

        .work-gallery-grid {
          column-count: 3;
          column-gap: clamp(12px, 1.5vw, 22px);
          width: min(100%, 1680px);
          margin: 0 auto;
        }

        .work-gallery-item {
          position: relative;
          container-type: inline-size;
          display: inline-block;
          width: 100%;
          min-width: 0;
          margin: 0 0 clamp(12px, 1.5vw, 22px);
          aspect-ratio: 4 / 3;
          padding: 0;
          overflow: hidden;
          break-inside: avoid;
          border: 1px solid rgba(231, 195, 139, 0.28);
          border-radius: 3px 22px 3px 3px;
          background: #151313;
          color: inherit;
          font: inherit;
          text-align: left;
          cursor: pointer;
          box-shadow: 0 16px 42px rgba(0, 0, 0, 0.26);
          transition:
            border-color 0.35s ease,
            border-radius 0.45s ease,
            box-shadow 0.4s ease,
            transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1);
        }

        .work-gallery-item-portrait {
          border-radius: 24px 3px 3px 3px;
        }

        .work-gallery-item-landscape {
          border-radius: 3px 26px 3px 3px;
        }

        .work-gallery-item::before {
          position: absolute;
          inset: 0;
          z-index: 1;
          content: "";
          pointer-events: none;
          opacity: 0.18;
          background:
            repeating-linear-gradient(
              135deg,
              transparent 0 18px,
              rgba(255, 232, 190, 0.12) 19px,
              transparent 20px 38px
            );
          mix-blend-mode: screen;
          transition: opacity 0.4s ease;
        }

        .work-gallery-item::after {
          position: absolute;
          top: 16px;
          right: 16px;
          z-index: 3;
          display: grid;
          width: 38px;
          height: 38px;
          place-items: center;
          border: 1px solid rgba(255, 235, 203, 0.58);
          border-radius: 50%;
          background: rgba(12, 12, 12, 0.36);
          color: #fff1d9;
          content: "↗";
          font-size: 1rem;
          opacity: 0;
          transform: translate(-5px, 5px) rotate(-35deg);
          backdrop-filter: blur(8px);
          transition:
            opacity 0.3s ease,
            transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1),
            background 0.3s ease;
        }

        .work-gallery-item:focus-visible {
          outline: 2px solid #f0c77b;
          outline-offset: 5px;
          z-index: 4;
        }

        .work-gallery-item img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
          filter: saturate(0.84) contrast(1.04) brightness(0.76);
          transition:
            transform 0.9s cubic-bezier(0.16, 1, 0.3, 1),
            filter 0.8s ease;
        }

        .work-gallery-item:hover img {
          transform: scale(1.045);
          filter: saturate(1.12) contrast(1.06) brightness(0.88);
        }

        .work-gallery-item:hover,
        .work-gallery-item:focus-visible {
          z-index: 2;
          transform: translateY(-5px);
          border-color: rgba(245, 205, 137, 0.78);
          box-shadow:
            0 24px 56px rgba(0, 0, 0, 0.44),
            0 0 28px rgba(229, 173, 89, 0.12);
        }

        .work-gallery-item:hover::before,
        .work-gallery-item:focus-visible::before {
          opacity: 0.32;
        }

        .work-gallery-item:hover::after,
        .work-gallery-item:focus-visible::after {
          opacity: 1;
          transform: translate(0, 0) rotate(0);
          background: rgba(169, 97, 40, 0.72);
        }

        .work-gallery-item-shade {
          position: absolute;
          inset: 0;
          z-index: 2;
          background:
            linear-gradient(180deg, rgba(5, 6, 8, 0.08), transparent 30%),
            linear-gradient(0deg, rgba(5, 5, 5, 0.88), rgba(8, 8, 8, 0.28) 32%, transparent 68%);
          transition: opacity 0.35s ease;
        }

        .work-gallery-item-number {
          position: absolute;
          top: clamp(10px, 4cqi, 17px);
          left: clamp(11px, 4.2cqi, 18px);
          z-index: 3;
          color: rgba(255, 242, 219, 0.9);
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(0.75rem, 4.2cqi, 1.6rem);
          font-style: italic;
          line-height: 1;
          text-shadow: 0 2px 14px rgba(0, 0, 0, 0.45);
        }

        .work-gallery-item-info {
          position: absolute;
          left: clamp(11px, 4cqi, 28px);
          right: clamp(11px, 4cqi, 28px);
          bottom: clamp(11px, 4cqi, 26px);
          z-index: 3;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: clamp(3px, 1.4cqi, 6px);
          transform: translateY(5px);
          transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
        }

        .work-gallery-item:hover .work-gallery-item-info,
        .work-gallery-item:focus-visible .work-gallery-item-info {
          transform: translateY(0);
        }

        .work-gallery-item-info small {
          color: #f3c477;
          font-size: clamp(0.4rem, 1.45cqi, 0.56rem);
          font-weight: 600;
          letter-spacing: 0.13em;
          text-transform: uppercase;
        }

        .work-gallery-item-info strong {
          color: #f5f0e8;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(0.64rem, 5.6cqi, 1.95rem);
          font-weight: 400;
          line-height: 1;
          letter-spacing: -0.035em;
          text-wrap: balance;
          text-shadow: 0 3px 20px rgba(0, 0, 0, 0.35);
        }

        .work-lightbox {
          position: fixed;
          inset: 0;
          z-index: 10003;
          display: grid;
          place-items: center;
          padding: clamp(16px, 4vw, 56px);
          background: rgba(5, 5, 5, 0.94);
          backdrop-filter: blur(12px);
        }

        .work-lightbox-dialog {
          position: relative;
          display: flex;
          flex-direction: column;
          width: min(100%, 1400px);
          max-height: 100%;
          padding: clamp(10px, 1.5vw, 20px);
          border: 1px solid rgba(240, 168, 74, 0.32);
          background: #11100e;
          box-shadow: 0 30px 100px rgba(0, 0, 0, 0.65);
        }

        .work-lightbox-dialog > img {
          display: block;
          width: 100%;
          height: min(76vh, 900px);
          object-fit: contain;
          background: #080808;
        }

        .work-lightbox-caption {
          display: flex;
          flex-wrap: wrap;
          align-items: baseline;
          justify-content: space-between;
          gap: 8px 20px;
          padding: 14px 2px 2px;
        }

        .work-lightbox-caption small {
          color: #f0a84a;
          font-size: 0.62rem;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }

        .work-lightbox-caption strong {
          color: #f5f0e8;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(1.15rem, 2vw, 1.6rem);
          font-weight: 400;
        }

        /* ==============================================================
           PROCESS SECTION
           ============================================================== */
        .process-section {
          position: relative;
          width: 100%;
          padding: 0;
          background: #080808;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          overflow: hidden;
        }

        .process-pinned-wrap {
          height: 100vh;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 24px 0 112px;
        }

        .process-top-header {
          width: 100%;
          margin: 0 0 20px;
          padding: 0 var(--page-gutter);
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 32px;
        }

        .process-heading-lockup {
          display: flex;
          align-items: center;
          gap: clamp(10px, 2vw, 22px);
          min-width: 0;
        }

        .process-reel-wheel {
          display: block;
          width: clamp(42px, 5vw, 64px);
          height: auto;
          flex: 0 0 auto;
          overflow: visible;
          transform-origin: center;
          will-change: transform;
          filter: drop-shadow(0 0 10px rgba(240, 168, 74, 0.28));
        }

        .process-reel-rim {
          fill: rgba(240, 168, 74, 0.08);
          stroke: #f0a84a;
          stroke-width: 2;
        }

        .process-reel-inner-rim {
          fill: none;
          stroke: rgba(255, 217, 160, 0.5);
          stroke-width: 1;
        }

        .process-reel-hole {
          fill: #080808;
          stroke: rgba(255, 217, 160, 0.85);
          stroke-width: 1.5;
        }

        .process-reel-hub {
          fill: #f0a84a;
          stroke: #ffe0ad;
          stroke-width: 1.5;
        }

        .process-heading {
          margin-bottom: 0;
          font-family: 'Inter', sans-serif;
          font-style: normal;
          font-weight: 800;
          font-size: clamp(1.9rem, 3.2vw, 3.4rem);
          letter-spacing: -0.05em;
          text-transform: uppercase;
        }

        .process-highlight {
          color: #f0a84a;
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-style: italic;
          font-weight: 600;
        }

        .process-scroll-hint {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 10px;
          font-size: 10px;
          letter-spacing: 0.24em;
          color: rgba(255, 255, 255, 0.5);
        }

        .process-progress-bar {
          width: 180px;
          height: 2px;
          background: rgba(255, 255, 255, 0.12);
          border-radius: 999px;
          overflow: hidden;
        }

        .process-progress-fill {
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, #FF8C00, #FFB347);
          transform: scaleX(0);
          transform-origin: left center;
        }

        .process-slider-viewport {
          width: 100%;
          overflow: hidden;
        }

        .process-scroll-hint-mobile {
          display: none;
        }

        .team-scroll-hint-mobile {
          display: none;
        }

        .process-merged-track {
          display: inline-flex;
          flex-wrap: nowrap;
          flex-shrink: 0;
          align-items: stretch;
          gap: 24px;
          width: max-content;
          height: clamp(440px, 62vh, 560px);
          margin-left: var(--page-gutter);
          margin-right: 120px;
          will-change: transform;
        }

        .process-merged-panel {
          position: relative;
          height: 100%;
          width: clamp(586.67px, 82.6667vh, 746.67px);
          flex: 0 0 auto;
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 17px;
          box-shadow: 0 20px 48px rgba(0, 0, 0, 0.45);
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .process-merged-panel--with-image {
          cursor: pointer;
          background: #080808;
        }

        .process-merged-panel--text-only {
          background-color: #0b0c10;
          background-image:
            linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
          background-size: 28px 28px;
        }

        .process-concept-full-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: contain;
          object-position: center;
          display: block;
          z-index: 0;
          mix-blend-mode: lighten;
          transition: transform 0.7s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .process-panel-scrim {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            180deg,
            rgba(6, 6, 8, 0.78) 0%,
            rgba(6, 6, 8, 0.18) 28%,
            rgba(6, 6, 8, 0.06) 55%,
            rgba(6, 6, 8, 0.65) 78%,
            rgba(6, 6, 8, 0.92) 100%
          );
          z-index: 1;
          pointer-events: none;
        }

        .process-panel-content {
          position: relative;
          z-index: 4;
          height: 100%;
          padding: 30px 28px 26px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .process-panel-bottom {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 20px;
        }

        .process-node-dot-wrap {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 20px;
        }

        .process-node-dot {
          width: 11px;
          height: 11px;
          border-radius: 50%;
          background: #ffffff;
          box-shadow:
            0 0 12px 3px rgba(255, 255, 255, 0.9),
            0 0 24px 6px rgba(255, 150, 40, 0.75);
        }

        .process-panel-keywords {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .process-panel-keywords li {
          font-size: 10.5px;
          font-weight: 400;
          letter-spacing: 0.24em;
          text-transform: uppercase;
          color: rgba(255, 255, 255, 0.82);
        }

        /* SERVICES */
        .services-section {
          position: relative;
          width: 100%;
          max-width: none;
          margin: 0;
          padding: 60px var(--page-gutter) 56px;
          color: #f2efe9;
        }

        .services-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 32px;
          margin-bottom: 26px;
        }

        .services-intro { flex: 1 1 auto; min-width: 0; }

        .services-label {
          display: block;
          margin-bottom: 16px;
          color: #d39a4b;
          letter-spacing: 0.28em;
          font-size: 0.7rem;
          font-weight: 500;
          text-transform: uppercase;
        }

        .services-heading {
          margin: 0;
          font-size: clamp(2.8rem, 4vw, 5.25rem);
          line-height: 0.88;
          letter-spacing: -0.07em;
          font-weight: 700;
          text-transform: uppercase;
          color: #f4efe8;
        }

        .services-highlight { color: #f0a84a; }

        .services-grid {
          display: grid;
          width: 100%;
          grid-template-columns: minmax(0, 1fr);
          gap: clamp(28px, 5vw, 72px);
        }

        .service-row {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          align-items: stretch;
          gap: clamp(24px, 3.5vw, 64px);
        }

        .service-row:nth-child(4) {
          translate: 0 -28px;
          margin-bottom: -28px;
        }

        .service-card {
          width: 100%;
          position: relative;
          overflow: hidden;
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,0.14);
          background: #101010;
          cursor: pointer;
          isolation: isolate;
          transition: transform 0.45s cubic-bezier(0.16,1,0.3,1), box-shadow 0.45s ease, border-color 0.45s ease;
          min-width: 0;
          min-height: 460px;
          height: 100%;
          aspect-ratio: auto;
        }

        .service-row:nth-child(even) .service-card {
          grid-column: 2;
          grid-row: 1;
        }

        .service-row:nth-child(4) .service-media img,
        .service-row:nth-child(4) .service-media video {
          object-fit: cover;
          object-position: center 75%;
        }

        .service-detail {
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: center;
          max-width: none;
          min-width: 0;
          padding: clamp(28px, 3.2vw, 52px);
          overflow: hidden;
          border: 1px solid rgba(255,255,255,0.09);
          border-radius: 18px;
          background:
            radial-gradient(ellipse at 100% 0%, rgba(240,168,74,0.09), transparent 48%),
            linear-gradient(145deg, rgba(255,255,255,0.045), rgba(255,255,255,0.012));
          color: #f2efe9;
        }

        .service-row:nth-child(even) .service-detail {
          grid-column: 1;
          grid-row: 1;
        }

        .service-detail-index {
          display: block;
          margin-bottom: 18px;
          color: #f0a84a;
          font-size: 0.68rem;
          font-weight: 600;
          letter-spacing: 0.16em;
          text-transform: uppercase;
        }

        .service-detail h3 {
          max-width: 25ch;
          margin: 0 0 18px;
          font-family: inherit;
          font-size: clamp(1.85rem, 2.6vw, 3.15rem);
          font-weight: 600;
          line-height: 1.08;
          letter-spacing: -0.055em;
        }

        .service-detail p {
          max-width: 58ch;
          margin: 0;
          color: rgba(255,255,255,0.68);
          font-size: clamp(0.9rem, 0.95vw, 1rem);
          line-height: 1.72;
        }

        .service-detail-highlights {
          display: grid;
          gap: 0;
          margin: 26px 0 0;
          padding: 0;
          list-style: none;
        }

        .service-detail-highlights li {
          display: grid;
          grid-template-columns: 30px minmax(0, 1fr);
          align-items: baseline;
          gap: 10px;
          padding: 11px 0;
          border-top: 1px solid rgba(255,255,255,0.1);
          color: rgba(255,255,255,0.82);
          font-size: clamp(0.74rem, 0.9vw, 0.88rem);
          line-height: 1.45;
        }

        .service-highlight-index {
          color: #f0a84a;
          font-size: 0.65rem;
          font-weight: 600;
          letter-spacing: 0.08em;
        }

        .service-detail-line {
          display: block;
          width: min(100%, 120px);
          height: 1px;
          margin-top: 28px;
          background: linear-gradient(
            90deg,
            rgba(211, 154, 75, 0.02),
            rgba(211, 154, 75, 0.52) 45%,
            rgba(211, 154, 75, 0.08)
          );
        }

        .service-card.small { min-height: 0; }

        .service-card:hover {
          transform: translateY(-6px);
          border-color: rgba(240, 168, 74, 0.38);
          box-shadow: 0 28px 70px rgba(0,0,0,0.5), 0 0 0 1px rgba(240,168,74,0.08);
        }

        .service-media {
          position: absolute;
          inset: 0;
          overflow: hidden;
          border-radius: 12px;
          z-index: 0;
          background: #101010;
        }

        .service-media img,
        .service-media video {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          filter: saturate(0.88) contrast(1.04) brightness(0.78);
          transition: transform 0.8s cubic-bezier(0.16,1,0.3,1), filter 0.8s ease;
        }

        .service-card:hover .service-media img,
        .service-card:hover .service-media video {
          transform: scale(1.045);
          filter: saturate(1) contrast(1.06) brightness(0.84);
        }

        .service-video-overlay { opacity: 0; transition: opacity 0.35s ease; z-index: 1; }
        .service-card:hover .service-video-overlay[data-playing="true"] { opacity: 1; }

        .service-card-content {
          position: absolute;
          inset: 0;
          z-index: 2;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: 30px 32px 26px;
          background: linear-gradient(180deg, rgba(0,0,0,0.02) 0%, rgba(0,0,0,0.16) 34%, rgba(0,0,0,0.88) 100%);
        }

        .service-topline {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 8px;
        }

        .service-number {
          color: #f0a84a;
          font-size: clamp(1.5rem, 1.8vw, 2.5rem);
          font-weight: 700;
          letter-spacing: -0.06em;
        }

        .service-kicker {
          color: rgba(255,255,255,0.72);
          font-size: 0.56rem;
          letter-spacing: 0.2em;
          text-transform: uppercase;
        }

        .service-card h3 {
          margin: 0 0 10px;
          font-size: clamp(2.2rem, 2.8vw, 4rem);
          line-height: 0.88;
          letter-spacing: -0.07em;
          text-transform: uppercase;
          color: #f7f2e9;
          white-space: pre-line;
        }

        .service-card p {
          margin: 0;
          color: rgba(255,255,255,0.72);
          font-size: 0.72rem;
          line-height: 1.62;
        }

        .service-cta {
          margin-top: 18px;
          width: fit-content;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 11px 15px;
          border: 1px solid rgba(240, 168, 74, 0.72);
          background: rgba(8, 8, 10, 0.42);
          color: #f4c276;
          font-size: 0.6rem;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .service-cta:hover {
          background: #f0a84a;
          border-color: #f0a84a;
          color: #17120c;
        }

        .services-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 22px;
          padding-top: 16px;
          border-top: 1px solid rgba(255,255,255,0.14);
          color: rgba(255,255,255,0.72);
          font-size: 0.7rem;
          letter-spacing: 0.18em;
          text-transform: uppercase;
        }

        .services-footer-index { color: #f0a84a; }

        /* CASE STUDIES WEBGL STAGE */
        .light-showcase-section {
          position: relative;
          overflow: visible;
          isolation: isolate;
          padding: 0;
          border: 0;
          background: #09090a;
          color: #f5f2ec;
          font-family: Arial, Helvetica, sans-serif;
          font-style: normal;
          scroll-margin-top: 84px;
        }

        .light-showcase-section::before,
        .light-showcase-section::after {
          content: none;
        }

        .light-showcase-inner {
          width: min(100%, 1500px);
          margin: 0 auto;
          padding: clamp(72px, 8vw, 112px) clamp(20px, 5vw, 76px);
        }

        .case-studies-heading {
          margin-bottom: clamp(28px, 4vw, 48px);
        }

        .case-studies-eyebrow {
          display: inline-block;
          margin-bottom: 14px;
          padding-bottom: 8px;
          border-bottom: 1px solid rgba(240, 168, 74, 0.5);
          color: #f0a84a;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.13em;
          text-transform: uppercase;
        }

        .case-studies-heading h2 {
          color: #f5f2ec;
          font: 700 clamp(2rem, 4.2vw, 4rem) / 0.98 Arial, Helvetica, sans-serif;
          letter-spacing: -0.055em;
        }

        .case-studies-heading p {
          margin-top: 12px;
          color: #a9a49a;
          font: 400 clamp(0.9rem, 1.15vw, 1.05rem) / 1.5 Arial, Helvetica, sans-serif;
        }

        .case-study-layout {
          display: grid;
          grid-template-columns: clamp(260px, 27vw, 350px) minmax(0, 1fr);
          align-items: start;
          gap: clamp(28px, 3.5vw, 52px);
        }

        .case-study-sidebar {
          display: grid;
          align-content: start;
          min-width: 0;
        }

        .case-study-sidebar-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin: 0 0 12px;
          padding: 0 4px 12px 0;
          border-bottom: 1px solid rgba(245, 242, 236, 0.16);
          color: #a9a49a;
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.13em;
          text-transform: uppercase;
        }

        .case-study-sidebar-heading span:last-child {
          color: #f0a84a;
          font-variant-numeric: tabular-nums;
        }

        .case-study-sidebar-heading i {
          padding: 0 3px;
          color: rgba(245, 242, 236, 0.38);
          font-style: normal;
        }

        .case-study-tabs {
          --case-study-tab-height: clamp(80px, 7.6vw, 116px);
          display: grid;
          grid-template-rows: repeat(4, var(--case-study-tab-height));
          grid-auto-rows: var(--case-study-tab-height);
          height: clamp(344px, calc(30.4vw + 24px), 488px);
          align-content: start;
          gap: 8px;
          overflow-y: auto;
          overscroll-behavior: contain;
          scrollbar-color: rgba(240, 168, 74, 0.5) transparent;
          scrollbar-width: thin;
        }

        .case-study-tab {
          position: relative;
          display: grid;
          grid-template-columns: 30px minmax(0, 1fr);
          align-items: center;
          gap: 12px;
          width: 100%;
          margin: 0;
          padding: 18px 14px;
          border: 1px solid rgba(245, 242, 236, 0.1);
          border-radius: 9px;
          background: linear-gradient(110deg, rgba(245, 242, 236, 0.035), rgba(245, 242, 236, 0.008));
          color: #a9a49a;
          text-align: left;
          cursor: pointer;
          transform: translateX(0);
          transition: color 250ms ease, transform 350ms ease, border-color 250ms ease, background 250ms ease;
        }

        .case-study-tab::after {
          position: absolute;
          right: 12px;
          bottom: 0;
          left: 12px;
          height: 2px;
          background: #f0a84a;
          content: "";
          transform: scaleX(0);
          transform-origin: left center;
          transition: transform 900ms cubic-bezier(0.2, 0.7, 0.2, 1);
          border-radius: 2px;
        }

        .case-study-tab.is-active {
          color: #f5f2ec;
          border-color: rgba(240, 168, 74, 0.35);
          background: linear-gradient(110deg, rgba(240, 168, 74, 0.13), rgba(240, 168, 74, 0.025));
          transform: translateX(6px);
        }

        .case-study-tab:hover {
          border-color: rgba(245, 242, 236, 0.28);
          background: linear-gradient(110deg, rgba(245, 242, 236, 0.075), rgba(245, 242, 236, 0.018));
          color: #f5f2ec;
          box-shadow: none;
        }

        .case-study-tab.is-active:hover {
          border-color: rgba(240, 168, 74, 0.5);
          background: linear-gradient(110deg, rgba(240, 168, 74, 0.16), rgba(240, 168, 74, 0.035));
        }

        .case-study-tab.is-active::after { transform: scaleX(1); }
        .case-study-tab-number { color: #f0a84a; font-size: 0.7rem; font-weight: 700; letter-spacing: 0.12em; }
        .case-study-tab-copy { display: grid; gap: 7px; }
        .case-study-tab-copy strong { color: inherit; font-size: clamp(0.95rem, 1.25vw, 1.12rem); font-weight: 700; }
        .case-study-tab-copy small { color: #a9a49a; font-size: 0.72rem; line-height: 1.4; }

        .case-study-tab:focus-visible,
        .case-study-content button:focus-visible,
        .case-detail-overlay button:focus-visible,
        .case-lightbox:focus-visible {
          outline: 3px solid #f0a84a;
          outline-offset: 4px;
        }

        .case-study-content { min-width: 0; }

        .case-stage-shell {
          position: relative;
          overflow: hidden;
          width: 100%;
          aspect-ratio: 16 / 9;
          border: 1px solid rgba(240, 168, 74, 0.45);
          border-radius: 14px;
          background: #111;
          box-shadow: 0 28px 80px rgba(0, 0, 0, 0.58);
          isolation: isolate;
        }

        .case-stage-shell--aligned { width: min(100%, 960px); }

        .case-stage-canvas,
        .case-stage-fallback {
          position: absolute;
          inset: 0;
          display: block;
          width: 100%;
          height: 100%;
        }

        .case-stage-canvas canvas { display: block; width: 100%; height: 100%; }
        .case-stage-fallback { object-fit: cover; }
        .case-stage-fallback--contain { object-fit: contain; }

        .case-stage-accessible-image {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }

        .case-stage-title {
          position: absolute;
          z-index: 2;
          right: 0;
          bottom: 0;
          left: 0;
          padding: clamp(22px, 4vw, 48px);
          background: linear-gradient(0deg, rgba(4, 4, 5, 0.9), transparent);
          animation: case-stage-title-in 420ms ease both;
          pointer-events: none;
        }

        .case-stage-title h3 {
          color: #f5f2ec;
          font: 700 clamp(1.8rem, 4.4vw, 4rem) / 0.98 Arial, Helvetica, sans-serif;
          letter-spacing: -0.05em;
        }

        .case-stage-title p {
          margin-top: 9px;
          color: rgba(245, 242, 236, 0.76);
          font-size: 0.86rem;
        }

        @keyframes case-stage-title-in {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .case-study-facts-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          padding: 16px 0 18px;
          border-bottom: 1px solid rgba(245, 242, 236, 0.14);
        }

        .case-study-facts {
          display: flex;
          flex-wrap: wrap;
          gap: clamp(18px, 3vw, 42px);
        }

        .case-study-facts > div { display: grid; gap: 7px; }
        .case-study-facts small { color: #a9a49a; font-size: 0.65rem; letter-spacing: 0.12em; text-transform: uppercase; }
        .case-study-facts strong { color: #f5f2ec; font-size: 0.85rem; font-weight: 700; }

        .case-open-detail {
          flex: 0 0 auto;
          display: inline-flex;
          align-items: center;
          gap: 9px;
          margin: 0;
          padding: 12px 18px;
          border: 1px solid #f0a84a;
          border-radius: 999px;
          background: #f0a84a;
          color: #09090a;
          font-size: 0.78rem;
          font-weight: 700;
          cursor: pointer;
          transition: background 200ms ease, transform 200ms ease;
        }

        .case-open-detail:hover { background: #f5c27b; transform: translateY(-2px); }
        .case-gallery-label { margin: 15px 0 10px; color: #a9a49a; font-size: 0.72rem; }

        .case-gallery-strip {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 10px;
        }

        .case-gallery-tile {
          position: relative;
          min-width: 0;
          overflow: hidden;
          margin: 0;
          aspect-ratio: 16 / 9;
          padding: 0;
          border: 1px solid rgba(245, 242, 236, 0.14);
          border-radius: 8px;
          background: #171513;
          cursor: pointer;
          transition: transform 250ms ease, border-color 250ms ease;
        }

        .case-gallery-tile:hover,
        .case-gallery-tile:focus-visible {
          z-index: 1;
          border-color: rgba(240, 168, 74, 0.8);
          transform: translateY(-6px);
        }

        .case-gallery-image { display: block; width: 100%; height: 100%; object-fit: cover; }
        .case-gallery-image--contain { object-fit: contain; }

        .case-gallery-tile--visual {
          display: grid;
          place-items: center;
          cursor: default;
          background:
            radial-gradient(ellipse at 50% 45%, rgba(240, 168, 74, 0.13), transparent 48%),
            linear-gradient(145deg, #191715, #0d0d0e 62%, #17120d);
        }

        .case-gallery-tile--visual::before,
        .case-gallery-tile--visual::after {
          position: absolute;
          content: "";
          pointer-events: none;
        }

        .case-gallery-tile--visual::before {
          width: 42%;
          height: 56%;
          border: 1px solid rgba(240, 168, 74, 0.3);
          border-radius: 50% 50% 2px 2px;
          box-shadow: 0 0 32px rgba(240, 168, 74, 0.08), inset 0 0 24px rgba(240, 168, 74, 0.05);
        }

        .case-gallery-tile--visual::after {
          inset: 12px;
          border: 1px solid rgba(245, 242, 236, 0.08);
        }

        .case-gallery-visual-index {
          position: relative;
          z-index: 1;
          color: rgba(240, 168, 74, 0.7);
          font-size: clamp(1.25rem, 2.4vw, 2rem);
          font-weight: 700;
          letter-spacing: -0.06em;
        }

        .case-gallery-tile--visual .case-gallery-caption--visible {
          transform: none;
        }

        .case-gallery-tile--visual:hover,
        .case-gallery-tile--visual:focus-visible {
          border-color: rgba(245, 242, 236, 0.14);
          transform: none;
        }

        .case-gallery-caption {
          position: absolute;
          right: 0;
          bottom: 0;
          left: 0;
          padding: 28px 10px 9px;
          background: linear-gradient(transparent, rgba(0, 0, 0, 0.86));
          color: #f5f2ec;
          font-size: 0.72rem;
          font-weight: 700;
          text-align: left;
          transform: translateY(100%);
          transition: transform 250ms ease;
        }

        .case-gallery-tile:hover .case-gallery-caption,
        .case-gallery-tile:focus-visible .case-gallery-caption { transform: translateY(0); }

        .case-detail-overlay {
          position: fixed;
          inset: 0;
          z-index: 1100;
          overflow-y: auto;
          overscroll-behavior: contain;
          background: #09090a;
          color: #f5f2ec;
          font-family: Arial, Helvetica, sans-serif;
          font-style: normal;
        }

        .case-detail-inner {
          width: min(100%, 1440px);
          margin: 0 auto;
          padding: 20px clamp(20px, 5vw, 76px) 72px;
        }

        .case-detail-topbar { display: flex; align-items: center; justify-content: space-between; gap: 20px; min-height: 52px; margin-bottom: 24px; }
        .case-detail-controls { display: flex; align-items: center; gap: 10px; }
        .case-detail-back,
        .case-detail-step { border: 1px solid rgba(245, 242, 236, 0.22); background: transparent; color: #f5f2ec; cursor: pointer; font: 700 0.82rem Arial, Helvetica, sans-serif; }
        .case-detail-back { padding: 11px 14px; border-radius: 999px; }
        .case-detail-counter { color: #a9a49a; font-size: 0.78rem; font-weight: 700; letter-spacing: 0.12em; }
        .case-detail-step { display: grid; width: 38px; height: 38px; place-items: center; border-radius: 50%; font-size: 1.1rem; }
        .case-detail-back:hover,
        .case-detail-step:hover { border-color: #f0a84a; color: #f0a84a; }
        .case-detail-hero { display: block; width: 100%; max-height: 68vh; aspect-ratio: 21 / 9; border: 1px solid rgba(240, 168, 74, 0.45); border-radius: 10px; background: #171513; object-fit: cover; }
        .case-detail-hero--contain { object-fit: contain; }
        .case-detail-hero--visual {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: flex-end;
          gap: 12px;
          overflow: hidden;
          padding: clamp(24px, 5vw, 64px);
          background:
            radial-gradient(ellipse at 70% 40%, rgba(240, 168, 74, 0.14), transparent 48%),
            repeating-linear-gradient(0deg, transparent 0 54px, rgba(245, 242, 236, 0.035) 55px 56px),
            repeating-linear-gradient(90deg, transparent 0 54px, rgba(245, 242, 236, 0.035) 55px 56px),
            linear-gradient(125deg, #1a1815, #0b0b0c 58%, #1c140c);
        }
        .case-detail-hero--visual span { color: #f0a84a; font-size: 0.68rem; font-weight: 700; letter-spacing: 0.16em; }
        .case-detail-hero--visual strong { color: #f5f2ec; font-size: clamp(1.5rem, 4vw, 3.5rem); letter-spacing: -0.05em; }
        .case-detail-hero--visual i { color: #a9a49a; font-size: 0.85rem; font-style: normal; }
        .case-detail-title { margin: clamp(24px, 4vw, 54px) 0 28px; color: #f5f2ec; font: 700 clamp(2.6rem, 7vw, 6.5rem) / 0.9 Arial, Helvetica, sans-serif; letter-spacing: -0.055em; }
        .case-detail-facts { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); padding: 22px 0; border-top: 1px solid rgba(245, 242, 236, 0.2); border-bottom: 1px solid rgba(245, 242, 236, 0.2); }
        .case-detail-fact { display: grid; gap: 9px; padding: 0 18px; border-left: 1px solid rgba(245, 242, 236, 0.12); }
        .case-detail-fact:first-child { padding-left: 0; border-left: 0; }
        .case-detail-fact span { color: #a9a49a; font-size: 0.7rem; letter-spacing: 0.12em; text-transform: uppercase; }
        .case-detail-fact strong { color: #f5f2ec; font-size: clamp(0.9rem, 1.35vw, 1.15rem); font-weight: 700; }
        .case-detail-story { display: grid; grid-template-columns: minmax(0, 1fr) minmax(300px, 0.82fr); gap: clamp(32px, 8vw, 120px); padding: clamp(40px, 7vw, 96px) 0; }
        .case-detail-description { max-width: 680px; color: #f5f2ec; font-size: clamp(1.2rem, 2.05vw, 1.8rem); line-height: 1.5; }
        .case-detail-stats { display: grid; align-content: start; }
        .case-detail-stat { display: grid; gap: 5px; padding: 12px 0 16px; border-bottom: 1px solid rgba(245, 242, 236, 0.18); }
        .case-detail-stat:first-child { padding-top: 0; }
        .case-detail-stat strong { color: #f0a84a; font-size: clamp(2rem, 3.4vw, 3.2rem); font-weight: 700; letter-spacing: -0.045em; line-height: 1; }
        .case-detail-stat span { color: #a9a49a; font-size: 0.82rem; }
        .case-detail-gallery h3 { margin-bottom: 20px; color: #f5f2ec; font: 700 clamp(1.6rem, 2.6vw, 2.5rem) / 1 Arial, Helvetica, sans-serif; letter-spacing: -0.04em; }
        .case-detail-gallery-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
        .case-detail-gallery-grid .case-gallery-tile { aspect-ratio: 16 / 10; }
        .case-detail-next { display: flex; align-items: center; justify-content: space-between; gap: 20px; width: 100%; margin-top: clamp(48px, 8vw, 100px); padding: 22px 0; border: 0; border-top: 1px solid rgba(245, 242, 236, 0.2); background: transparent; color: #f5f2ec; text-align: left; cursor: pointer; transition: color 250ms ease, padding 250ms ease; }
        .case-detail-next span { display: grid; gap: 8px; }
        .case-detail-next small { color: #a9a49a; font-size: 0.7rem; letter-spacing: 0.13em; text-transform: uppercase; }
        .case-detail-next strong { font-size: clamp(1.35rem, 3vw, 2.6rem); font-weight: 700; letter-spacing: -0.04em; }
        .case-detail-next i { font-size: 2rem; font-style: normal; }
        .case-detail-next:hover { padding-left: 12px; color: #f0a84a; }

        .case-lightbox {
          position: fixed;
          inset: 0;
          z-index: 1200;
          display: grid;
          place-items: center;
          padding: 24px;
          background: rgba(3, 3, 4, 0.96);
          cursor: zoom-out;
          animation: case-detail-fade 180ms ease both;
        }

        .case-lightbox-content { width: min(1100px, 100%); margin: 0; cursor: default; }
        .case-lightbox-content img { display: block; width: 100%; aspect-ratio: 16 / 9; border: 1px solid rgba(240, 168, 74, 0.45); border-radius: 8px; background: #171513; object-fit: contain; }
        .case-lightbox-content figcaption { padding-top: 12px; color: #a9a49a; font-size: 0.9rem; text-align: center; }

        @keyframes case-detail-fade { from { opacity: 0; } to { opacity: 1; } }
        @media (max-width: 900px) {
          .case-study-layout { grid-template-columns: minmax(0, 1fr); align-items: start; gap: 22px; }
          .case-study-sidebar { display: block; }
          .case-study-tabs { --case-study-tab-height: 80px; height: 344px; padding: 0 4px 0 0; }
          .case-study-tab { display: flex; align-items: flex-start; gap: 9px; width: 100%; padding: 12px 14px; border: 1px solid rgba(245, 242, 236, 0.18); border-radius: 8px; }
          .case-study-tab::after { right: 10px; bottom: 5px; left: 10px; }
          .case-study-tab.is-active { border-color: rgba(240, 168, 74, 0.65); transform: translateY(-2px); }
          .case-study-tab-copy { gap: 5px; }
          .case-stage-shell { aspect-ratio: 4 / 3; }
          .case-detail-story { grid-template-columns: 1fr; gap: 28px; }
          .case-detail-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px 0; }
          .case-detail-fact:nth-child(3) { padding-left: 0; border-left: 0; }
        }

        @media (max-width: 600px) {
          .light-showcase-inner { padding: 72px 16px; }
          .case-study-facts-row { align-items: flex-start; flex-direction: column; }
          .case-study-facts { width: 100%; justify-content: space-between; gap: 12px; }
          .case-study-facts strong { max-width: 125px; font-size: 0.75rem; }
          .case-gallery-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
          .case-gallery-caption { transform: translateY(0); }
          .case-detail-inner { padding: 12px 16px 48px; }
          .case-detail-topbar { margin-bottom: 16px; }
          .case-detail-back { padding: 9px 11px; font-size: 0.75rem; }
          .case-detail-controls { gap: 7px; }
          .case-detail-step { width: 34px; height: 34px; }
          .case-detail-hero { aspect-ratio: 4 / 3; }
          .case-detail-fact { padding-right: 10px; padding-left: 12px; }
          .case-detail-fact:nth-child(3) { padding-left: 0; }
          .case-detail-gallery-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
          .case-lightbox { padding: 16px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .light-showcase-section *,
          .case-detail-overlay *,
          .case-lightbox * {
            scroll-behavior: auto !important;
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
          .case-study-tab,
          .case-stage-title,
          .case-gallery-tile,
          .case-detail-inner { transform: none !important; }
        }

        /* =====================================================
           TEAM SECTION
           ===================================================== */
        .team-scroll-section {
          position: relative;
          width: 100%;
          padding: 0;
          overflow: hidden;
          background: #121212;
        }

        .team-pinned-wrap {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: clamp(48px, 7vw, 88px) 0;
        }

        .team-top-header {
          width: 100%;
          margin: 0 0 30px;
          padding: 0 var(--page-gutter);
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 24px;
        }

        .team-heading {
          margin-bottom: 0;
        }

        .team-header-controls {
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .team-page-status {
          color: rgba(255, 255, 255, 0.55);
          font-size: 0.72rem;
          letter-spacing: 0.16em;
          white-space: nowrap;
        }

        .team-view-more {
          padding: 11px 20px;
          border: 1px solid rgba(255, 140, 0, 0.6);
          border-radius: 999px;
          background: transparent;
          color: #f0a84a;
          font: inherit;
          font-size: 0.7rem;
          font-weight: 600;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          cursor: pointer;
          transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
        }

        .team-view-more:hover,
        .team-view-more:focus-visible {
          border-color: #ff8c00;
          background: #ff8c00;
          color: #121212;
        }

        .team-scroll-viewport {
          width: 100%;
          overflow: hidden;
          padding: 12px 0;
        }

        .team-scroll-track {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          justify-content: center;
          gap: 26px;
          width: min(100% - 2 * var(--page-gutter), 1200px);
          margin: 0 auto;
        }

        @media (max-width: 900px) {
          .team-scroll-track {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        .team-slide-card {
          min-width: 0;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          overflow: hidden;
          background: #151515;
          display: flex;
          flex-direction: column;
          user-select: none;
          transition: transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94), border-color 0.4s ease, box-shadow 0.4s ease;
        }

        .team-all-page {
          position: fixed;
          inset: 0;
          z-index: 2000;
          overflow-y: auto;
          overscroll-behavior: contain;
          background: #121212;
          padding: max(32px, env(safe-area-inset-top)) var(--page-gutter) max(40px, env(safe-area-inset-bottom));
        }

        .team-all-page-inner {
          width: min(100%, 1200px);
          margin: 0 auto;
        }

        .team-all-page-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 24px;
          margin-bottom: 36px;
        }

        .team-all-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
          gap: 24px;
        }

        .team-all-grid .team-slide-card {
          width: 100%;
        }

        .team-all-grid .team-slide-img-wrap {
          height: clamp(220px, 30vw, 310px);
        }

        .team-slide-card:hover {
          transform: translateY(-8px);
          border-color: rgba(255, 140, 0, 0.5);
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5);
        }

        .team-slide-img-wrap {
          display: block;
          width: 100%;
          padding: 0;
          border: 0;
          color: inherit;
          text-align: inherit;
          cursor: default;
          position: relative;
          height: 310px;
          overflow: hidden;
          background: #101010;
        }

        .team-slide-img-wrap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 35%;
          transition: transform 0.6s ease;
        }

        .team-slide-card:hover .team-slide-img-wrap img {
          transform: scale(1.06);
        }

        .team-slide-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, transparent 45%, rgba(15, 15, 15, 0.96) 100%);
        }

        .team-slide-index {
          position: absolute;
          top: 16px;
          right: 16px;
          padding: 5px 10px;
          border-radius: 50px;
          background: rgba(10, 10, 10, 0.65);
          border: 1px solid rgba(255, 140, 0, 0.35);
          color: #f0a84a;
          font-size: 11px;
          letter-spacing: 0.14em;
          backdrop-filter: blur(8px);
        }

        .team-slide-body {
          padding: 20px 24px 24px;
          display: flex;
          flex-direction: column;
          flex-grow: 1;
        }

        .team-slide-role {
          font-size: 10px;
          font-weight: 500;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: #FF8C00;
          margin-bottom: 6px;
        }

        .team-slide-name {
          font-size: 21px;
          font-weight: 600;
          color: #fff;
          margin-bottom: 0;
        }

        /* FULLSCREEN */
        .fullscreen {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.95);
          backdrop-filter: blur(30px);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 5000;
          cursor: pointer;
        }

        .fullscreen img, .fullscreen video {
          max-width: 90%;
          max-height: 90%;
          object-fit: contain;
          border-radius: 12px;
        }

        /* CONTACT */
        .contact-section {
          padding: 56px var(--page-gutter);
          width: 100%;
          max-width: none;
          margin: 0;
          background-color: #0e0e0e;
          background-image:
            radial-gradient(ellipse at 10% 45%, rgba(166, 100, 34, 0.12), transparent 42%),
            linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
          background-size: auto, 72px 72px, 72px 72px;
        }

        .contact-inner {
          width: min(100%, 1536px);
          margin: 0 auto;
        }

        .contact-intro {
          display: grid;
          grid-template-columns: minmax(0, 1.5fr) minmax(280px, 0.55fr);
          align-items: end;
          column-gap: 48px;
          margin-bottom: 26px;
        }

        .contact-intro .contact-label {
          grid-column: 1 / -1;
          margin-bottom: 12px;
        }

        .contact-heading {
          font-family: 'Inter', sans-serif;
          font-size: clamp(36px, 3.2vw, 54px);
          font-weight: 800;
          font-style: normal;
          line-height: 1.04;
          margin: 0;
          letter-spacing: -1.6px;
          color: #ffffff;
          text-transform: uppercase;
        }

        .contact-heading-highlight {
          display: inline;
          margin: 0;
          font: inherit;
          font-style: normal;
          color: #efa844;
        }

        .contact-intro-copy {
          max-width: 390px;
          margin: 0 0 3px auto;
          color: rgba(255,255,255,0.64);
          font-size: 13px;
          line-height: 1.65;
        }

        .contact-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.95fr);
          align-items: stretch;
          gap: 36px;
        }

        .contact-form {
          display: flex;
          flex-direction: column;
          gap: 17px;
          min-width: 0;
          padding: 26px 28px;
          border: 1px solid rgba(255,255,255,0.11);
          border-radius: 15px;
          background: rgba(17,17,19,0.93);
        }

        .form-row {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 7px;
          min-width: 0;
        }

        .form-group label {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: rgba(255,255,255,0.62);
        }

        .contact-form input:not([type="hidden"]),
        .contact-form textarea,
        .contact-form select {
          box-sizing: border-box;
          width: 100%;
          min-width: 0;
          min-height: 46px;
          padding: 12px 14px;
          background: #202022;
          border: 1px solid rgba(43, 125, 132, 0.48);
          border-radius: 2px;
          color: #fff;
          font-family: inherit;
          font-size: 14px;
          font-weight: 400;
          outline: none;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }

        .contact-form textarea {
          min-height: 78px;
          resize: vertical;
        }

        .contact-form select {
          appearance: none;
          padding-right: 36px;
          color-scheme: dark;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='m1 1 5 5 5-5' fill='none' stroke='white' stroke-width='1.5'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 14px center;
        }

        .contact-form select option {
          background-color: #202022;
          color: #fff;
        }

        .contact-form input:focus,
        .contact-form textarea:focus,
        .contact-form select:focus { border-color: #f0a84a; }

        .contact-form input:hover,
        .contact-form textarea:hover,
        .contact-form select:hover {
          border-color: #f0a84a;
        }

        .contact-form-actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          padding: 0 10px;
        }

        .contact-form button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          min-height: 46px;
          padding: 0 28px;
          border: none;
          background: #efa844;
          color: #0a0a0a;
          cursor: pointer;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          white-space: nowrap;
          flex-shrink: 0;
          align-self: center;
          transition: all 0.4s ease;
        }

        .contact-form button:hover:not(:disabled) {
          background: #ffb84f;
          transform: translateY(-1px);
        }

        .contact-form button:disabled {
          cursor: wait;
          opacity: 0.75;
        }

        .contact-disclaimer {
          margin: 0;
          font-size: 12px;
          color: rgba(255,255,255,0.48);
          text-align: right;
        }

        /* MAP */
        .map-section {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 22px;
          min-width: 0;
          padding: 24px;
          border: 1px solid rgba(239,168,68,0.25);
          border-radius: 15px;
          background: rgba(17,17,19,0.93);
        }

        .map-address {
          min-width: 0;
        }

        .map-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
        }

        .map-heading .section-label {
          margin: 0;
          white-space: nowrap;
        }

        .address-text {
          margin: 10px 0 8px;
          font-size: 14px;
          font-weight: 400;
          line-height: 1.7;
          color: rgba(255,255,255,0.74);
        }

        .contact-email {
          color: #efa844;
          font-size: 12px;
          font-weight: 600;
          text-decoration: none;
        }

        .contact-email:hover {
          color: #ffc46e;
          text-decoration: underline;
        }

        .contact-socials {
          display: flex;
          flex-shrink: 0;
          gap: 9px;
          margin: 0;
        }

        .social-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 38px;
          height: 38px;
          border-radius: 9px;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          transition: all 0.3s ease;
        }

        .social-icon:hover {
          transform: translateY(-2px);
          border-color: rgba(239,168,68,0.55);
        }

        .map-embed {
          position: relative;
          width: 100%;
          aspect-ratio: 2.6 / 1;
          min-height: 190px;
          border-radius: 10px;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,0.1);
        }

        .map-embed iframe {
          display: block;
          width: 100%;
          height: 100%;
          filter: invert(0.9) hue-rotate(180deg) brightness(0.8) contrast(1.2);
        }

        /* FOOTER */
        .footer {
          border-top: 1px solid rgba(255,255,255,0.06);
          background: rgba(255,255,255,0.02);
        }

        .footer-inner {
          width: 100%;
          max-width: none;
          margin: 0;
          padding: 64px var(--page-gutter) 48px;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: clamp(20px, 3vw, 40px);
          align-items: start;
        }

        .footer-brand-col {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .footer-links-group {
          display: contents;
        }

        .footer-col {
          min-width: 0;
          text-align: center;
        }

        .footer-links-group > .footer-col {
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .footer-links-group > .footer-quick-links {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 4px 12px;
          align-items: start;
        }

        .footer-quick-links h4 {
          grid-column: 1 / -1;
        }

        .footer-links-group > .footer-col p {
          max-width: 30ch;
        }

        .footer-logo {
          display: block;
          width: 220px;
          height: 88px;
          margin: 0 auto 8px;
          object-fit: contain;
          object-position: center;
          filter: brightness(0.8);
        }

        .footer-copy {
          max-width: 30ch;
          font-size: 12px;
          color: rgba(255,255,255,0.42);
          line-height: 1.6;
          margin: 0;
        }

        .footer-col h4 {
          min-height: 20px;
          line-height: 20px;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.6);
          margin: 0 0 20px;
        }

        .footer-col a {
          display: block;
          color: rgba(255,255,255,0.5);
          text-decoration: none;
          font-size: 13px;
          font-weight: 300;
          line-height: 20px;
          margin-bottom: 12px;
          transition: color 0.3s ease;
        }

        .footer-col a:hover,
        .footer-col a:focus-visible { color: #FF8C00; }

        .footer-links-group > .footer-quick-links a {
          display: flex;
          width: 100%;
          min-height: 36px;
          align-items: center;
          justify-content: center;
          margin: 0;
          text-align: center;
        }

        .footer-col p {
          font-size: 13px;
          font-weight: 300;
          line-height: 1.8;
          color: rgba(255,255,255,0.5);
          margin: 0;
        }

        .footer-bottom { border-top: 1px solid rgba(255,255,255,0.08); }
        .footer-bottom-inner {
          width: min(100%, 1280px);
          margin: 0 auto;
          padding: 18px var(--page-gutter) max(18px, env(safe-area-inset-bottom));
          text-align: center;
        }

        .footer-bottom span {
          font-size: 11px;
          color: rgba(255,255,255,0.38);
          letter-spacing: 0.06em;
          line-height: 1.6;
        }

        /* RESPONSIVE */
        @media (max-width: 1200px) {
          .footer-inner {
            grid-template-columns: 1fr;
            gap: 32px;
            padding: 48px var(--page-gutter) 40px;
          }

          .footer-links-group {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 24px;
          }

          .footer-brand-col {
            align-items: center;
            text-align: center;
          }

          .footer-logo {
            width: 180px;
            height: 72px;
            margin: 0 auto 8px;
            object-position: center;
          }
        }

        @media (max-width: 980px) {
          :root {
            --page-gutter: clamp(12px, 2vw, 18px);
          }

          .footer-inner {
            grid-template-columns: 1fr;
            gap: 30px;
            padding: 48px var(--page-gutter) 40px;
          }

          .footer-links-group {
            gap: 24px;
          }

          .about-inner,
          .form-row {
            grid-template-columns: 1fr;
          }

          .contact-intro {
            grid-template-columns: minmax(0, 1fr);
            gap: 12px;
          }

          .contact-intro .contact-label {
            margin-bottom: 0;
          }

          .contact-intro-copy {
            margin: 0;
          }

          .contact-layout {
            grid-template-columns: minmax(0, 1fr);
            gap: 24px;
          }

          .contact-form .form-row {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .map-section {
            gap: 20px;
          }

          .services-grid {
            width: 100%;
          }

          .services-header,
          .process-top-header,
          .team-top-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .process-scroll-hint {
            align-items: flex-start;
          }

          .process-merged-track {
            margin-left: var(--page-gutter);
            margin-right: 60px;
          }

          .feature-work-copy {
            left: var(--page-gutter);
            width: min(400px, 48vw);
          }

          .feature-work-side-note { display: none; }
          .feature-work-journey { left: 30px; right: 30px; }
          .feature-work-timeline { gap: 12px; }
          .feature-work-stage-label { gap: 5px; font-size: 7px; }
        }

        @media (max-width: 900px) {
          .nav {
            padding: 16px var(--page-gutter);
          }

          .nav-toggle {
            display: flex;
          }

          .nav-links {
            position: fixed;
            top: 0;
            right: 0;
            width: min(82vw, 340px);
            height: 100vh;
            height: 100dvh;
            background: rgba(10,10,10,0.98);
            flex-direction: column;
            justify-content: center;
            align-items: center;
            gap: 32px;
            transform: translateX(101%);
            visibility: hidden;
            transition: transform 0.4s ease, visibility 0.4s ease;
          }

          .nav-links.nav-open {
            transform: translateX(0);
            visibility: visible;
          }
        }

        @media (max-width: 768px) {
          :root {
            --page-gutter: clamp(12px, 2vw, 16px);
          }

          .team-view-more {
            padding: 9px 16px;
          }

          .services-grid {
            width: 100%;
            grid-template-columns: minmax(0, 1fr);
            gap: 12px;
          }

          .service-row {
            grid-template-columns: minmax(0, 1fr);
            align-items: start;
            gap: 16px;
          }

          .service-row:nth-child(4) {
            translate: none;
            margin-bottom: 0;
          }

          .service-card,
          .service-card.small {
            width: 100%;
            height: auto;
            grid-column: 1;
            grid-row: 1;
            aspect-ratio: 1.45;
            min-height: 0;
          }

          .service-row:nth-child(even) .service-card {
            grid-column: 1;
            grid-row: 1;
          }

          .service-detail,
          .service-row:nth-child(even) .service-detail {
            grid-column: 1;
            grid-row: 2;
            max-width: none;
            padding: 22px 20px;
            align-self: stretch;
            border-radius: 14px;
          }

          .service-detail-index {
            margin-bottom: 14px;
            font-size: 0.58rem;
            letter-spacing: 0.16em;
          }

          .service-detail h3 {
            max-width: none;
            margin-bottom: 12px;
            font-size: clamp(1.5rem, 6.4vw, 2rem);
            line-height: 1.1;
            letter-spacing: -0.045em;
          }

          .service-detail p {
            font-size: 0.9rem;
            line-height: 1.68;
          }

          .service-detail-highlights {
            margin-top: 18px;
          }

          .service-detail-highlights li {
            grid-template-columns: 24px minmax(0, 1fr);
            gap: 8px;
            padding: 10px 0;
            font-size: 0.78rem;
          }

          .service-detail-line {
            margin-top: 22px;
          }

          .contact-section,
          .about-section {
            padding: 70px var(--page-gutter);
          }

          .contact-form {
            padding: 22px;
          }

          .contact-form .form-row {
            grid-template-columns: minmax(0, 1fr);
          }

          .map-section {
            padding: 22px;
            gap: 20px;
          }

          .feature-work-section {
            display: flex;
            height: auto;
            min-height: 100svh;
            flex-direction: column;
            padding: 94px 20px 20px;
          }

          .feature-work-background { object-position: center 68%; }

          .feature-work-shade {
            background:
              linear-gradient(90deg, rgba(3, 7, 10, 0.88), rgba(3, 7, 10, 0.32)),
              linear-gradient(0deg, rgba(2, 5, 7, 0.98) 0%, rgba(2, 5, 7, 0.68) 34%, rgba(2, 5, 7, 0.3) 100%);
          }

          .feature-work-topbar {
            position: relative;
            top: auto;
            left: auto;
            right: auto;
          }

          .feature-work-copy {
            position: relative;
            top: auto;
            left: auto;
            width: min(100%, 520px);
            margin-top: 54px;
          }

          .feature-work-copy h2 { font-size: clamp(2.6rem, 8vw, 4.4rem); }
          .feature-work-description { max-width: 390px; }
          .feature-work-journey {
            position: relative;
            left: auto;
            right: auto;
            bottom: auto;
            margin-top: auto;
            padding-top: 42px;
          }

          .feature-work-timeline {
            display: flex;
            gap: 14px;
            overflow-x: auto;
            padding: 12px 2px 16px;
            scroll-snap-type: x mandatory;
            scrollbar-width: thin;
            scrollbar-color: rgba(240,168,74,0.55) transparent;
          }

          .feature-work-stage { flex: 0 0 150px; scroll-snap-align: start; }
          .feature-work-stage-image { height: 64px; }
          .feature-work-journey-footer span:first-child,
          .feature-work-journey-footer span:last-child { display: none; }
          .process-top-header,
          .team-top-header { padding: 0 var(--page-gutter); }
          .process-merged-track {
            height: clamp(300px, 62svh, 460px);
            margin-left: var(--page-gutter);
            margin-right: 40px;
          }

          .process-slider-viewport {
            overflow-x: auto;
            overflow-y: hidden;
            overscroll-behavior-x: contain;
            -webkit-overflow-scrolling: touch;
            scroll-snap-type: x mandatory;
            scrollbar-width: none;
          }
          .process-slider-viewport::-webkit-scrollbar { display: none; }
          .process-merged-track { transform: none !important; }
          .process-merged-panel { scroll-snap-align: start; }
          .process-scroll-hint-desktop { display: none; }
          .process-scroll-hint-mobile { display: inline; }
          .process-merged-panel {
            width: clamp(400px, 82.6667svh, 613.33px);
          }
          .work-gallery-page {
            padding: 24px 20px 56px;
          }
          .work-gallery-topbar {
            gap: 12px;
            padding-bottom: 16px;
          }
          .work-gallery-back {
            flex: 0 0 auto;
            min-height: 44px;
            margin: 0;
            padding: 10px 0;
          }
          .work-gallery-index {
            text-align: right;
            font-size: 0.52rem;
            letter-spacing: 0.12em;
          }
          .work-gallery-header {
            grid-template-columns: minmax(0, 1fr);
            gap: 16px;
            padding: 50px 0 32px;
          }
          .work-gallery-header h1 {
            font-size: clamp(3.2rem, 15vw, 6rem);
            line-height: 0.9;
          }
          .work-gallery-header p {
            max-width: 100%;
            font-size: 0.9rem;
          }
          .work-gallery-grid {
            column-count: 2;
            column-gap: 12px;
          }

          .work-gallery-item {
            margin-bottom: 12px;
          }
        }

        @media (max-width: 700px) and (orientation: portrait) {
          .work-gallery-grid {
            column-count: 2;
          }
        }

        @media (max-width: 700px) and (orientation: landscape) {
          .work-gallery-grid {
            column-count: 3;
          }
        }

        @media (max-width: 600px) {
          :root {
            --page-gutter: 12px;
          }

          html,
          body {
            overflow-x: hidden;
          }

          .nav {
            padding: calc(10px + env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) 10px max(16px, env(safe-area-inset-left));
          }

          .nav-scrolled {
            padding-top: calc(8px + env(safe-area-inset-top));
            padding-bottom: 8px;
          }

          .nav-brand {
            font-size: clamp(12px, 3.6vw, 15px);
            letter-spacing: 0.08em;
          }

          .nav-toggle {
            width: 44px;
            height: 44px;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
          }

          .nav-links a {
            min-height: 44px;
            display: flex;
            align-items: center;
            font-size: 14px;
          }

          .hero {
            height: 100svh;
            min-height: 100svh;
            padding-right: var(--page-gutter);
            padding-left: var(--page-gutter);
            padding-top: calc(72px + env(safe-area-inset-top));
          }

          .section-heading,
          .about-heading,
          .contact-heading,
          .work-heading,
          .services-heading,
          .team-heading {
            overflow-wrap: anywhere;
          }

          .section-label {
            padding-left: 28px;
            font-size: 10px;
            letter-spacing: 0.22em;
          }

          .section-label::before {
            width: 18px;
          }

          .about-section,
          .contact-section {
            padding: 64px var(--page-gutter);
          }

          .about-inner {
            gap: 32px;
          }

          .about-heading {
            font-size: clamp(2.1rem, 8.5vw, 3rem);
            line-height: 1.02;
            margin-bottom: 20px;
          }

          .about-text {
            font-size: 15px;
            line-height: 1.8;
          }

          .marquee-section {
            gap: 14px;
            padding: 62px 0 30px;
          }

          .hero-bg-video {
            animation: none;
            transform: scale(1.04);
          }

          .marquee-track {
            gap: 14px;
            padding: 10px 0;
          }

          .marquee-item {
            width: min(72vw, 300px);
            height: auto;
            aspect-ratio: 3 / 2;
            border-radius: 14px;
          }

          .marquee-item-label {
            right: 8px;
            bottom: 8px;
            padding: 7px 8px;
            font-size: 0.42rem;
            letter-spacing: 0.08em;
          }

          .marquee-fade-left,
          .marquee-fade-right {
            width: 48px;
          }

          .services-section {
            padding: 48px var(--page-gutter) 36px;
          }

          .services-header {
            gap: 18px;
            margin-bottom: 22px;
          }

          .services-heading {
            font-size: clamp(2rem, 8.5vw, 3.25rem);
            line-height: 0.98;
            letter-spacing: -0.06em;
          }

          .services-label {
            font-size: 0.65rem;
          }

          .services-grid {
            gap: 10px;
          }

          .service-card,
          .service-card.small {
            min-width: 0;
            aspect-ratio: 1.4;
            min-height: 0;
          }

          .service-card-content {
            padding: clamp(14px, 4vw, 24px);
          }

          .service-topline {
            margin-bottom: 4px;
          }

          .service-number {
            font-size: clamp(1.15rem, 6vw, 1.5rem);
          }

          .service-kicker {
            display: none;
          }

          .service-card h3 {
            margin-bottom: 7px;
            font-size: clamp(1.25rem, 6vw, 1.8rem);
            line-height: 0.96;
            letter-spacing: -0.05em;
          }

          .service-card p {
            display: -webkit-box;
            overflow: hidden;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 3;
            font-size: clamp(0.68rem, 2.5vw, 0.78rem);
            line-height: 1.4;
          }

          .service-cta {
            min-height: 36px;
            width: fit-content;
            justify-content: flex-start;
            margin: 10px 0 0;
            padding: 8px 10px;
            gap: 6px;
            font-size: 0.52rem;
            letter-spacing: 0.1em;
          }

          .services-footer {
            gap: 8px;
            font-size: 0.56rem;
            letter-spacing: 0.1em;
          }

          .process-pinned-wrap {
            height: 100svh;
            min-height: 560px;
            padding: max(18px, env(safe-area-inset-top)) 0 max(18px, env(safe-area-inset-bottom));
          }

          .process-top-header,
          .team-top-header {
            padding: 0 var(--page-gutter);
            gap: 12px;
          }

          .process-top-header {
            margin-bottom: 14px;
          }

          .process-heading {
            font-size: clamp(1.55rem, 7vw, 2.4rem);
            line-height: 1.05;
          }

          .process-scroll-hint {
            gap: 7px;
            font-size: 8px;
            letter-spacing: 0.16em;
          }

          .process-progress-bar {
            width: min(180px, 46vw);
          }

          .process-merged-track {
            gap: 14px;
            height: clamp(220px, 48svh, 340px);
            margin-left: var(--page-gutter);
            margin-right: 24px;
          }

          .process-merged-panel {
            width: min(calc(100vw - 36px), 453.33px);
            height: auto;
            aspect-ratio: 4 / 3;
            align-self: center;
            border-radius: 12px;
          }

          .process-panel-keywords {
            gap: 5px;
          }

          .process-panel-keywords li {
            font-size: 9px;
            letter-spacing: 0.16em;
          }

          .team-pinned-wrap {
            height: auto;
            min-height: 100svh;
            padding: max(22px, env(safe-area-inset-top)) 0 max(22px, env(safe-area-inset-bottom));
          }

          .team-top-header {
            margin-bottom: 14px;
          }

          .team-heading {
            font-size: clamp(2rem, 8vw, 3rem);
            line-height: 1;
          }

          .team-scroll-track {
            width: calc(100% - 2 * var(--page-gutter));
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }

          .team-slide-card {
            border-radius: 12px;
          }

          .team-slide-img-wrap {
            height: clamp(150px, 29svh, 220px);
          }

          .team-slide-body {
            padding: 14px 12px 16px;
          }

          .team-slide-role {
            font-size: 8px;
            letter-spacing: 0.1em;
          }

          .team-slide-name {
            font-size: clamp(14px, 4vw, 18px);
          }

          .contact-heading,
          .contact-heading-highlight {
            font-size: clamp(2rem, 8.5vw, 3rem);
            line-height: 1.05;
          }

          .contact-heading {
            margin-bottom: 0;
            letter-spacing: -0.8px;
          }

          .contact-form {
            gap: 18px;
          }

          .contact-form .form-row {
            gap: 14px;
          }

          .form-group label {
            font-size: 10px;
            letter-spacing: 0.18em;
          }

          input,
          textarea,
          select {
            min-height: 48px;
            font-size: 16px;
          }

          .contact-form button {
            min-height: 52px;
            width: 100%;
            padding: 16px 20px;
            align-self: stretch;
            font-size: 12px;
          }

          .contact-form-actions {
            flex-direction: column;
            align-items: stretch;
            gap: 12px;
            padding: 0;
          }

          .contact-disclaimer {
            text-align: center;
          }

          .map-section {
            gap: 18px;
            margin-top: 0;
          }

          .map-heading {
            flex-wrap: wrap;
          }

          .contact-socials {
            gap: 7px;
          }

          .address-text {
            font-size: 15px;
          }

          .footer-inner {
            gap: 30px;
            padding: 40px var(--page-gutter) 32px;
          }

          .footer-brand-col {
            display: flex;
            flex-direction: column;
            align-items: center;
            text-align: center;
            column-gap: 0;
          }

          .footer-logo {
            width: 180px;
            height: 72px;
            margin: 0 auto 8px;
            grid-column: auto;
            grid-row: auto;
          }

          .footer-copy {
            grid-column: auto;
            margin: 0;
          }

          .footer-links-group {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 28px 20px;
          }

          .footer-links-group > .footer-quick-links {
            grid-column: 1 / -1;
          }

          .footer-links-group > .footer-col:last-child {
            grid-column: 1 / -1;
            padding-top: 20px;
            border-top: 1px solid rgba(255,255,255,0.08);
          }

          .footer-col h4 {
            margin-bottom: 14px;
            font-size: 10px;
            letter-spacing: 0.14em;
          }

          .footer-col a,
          .footer-col p {
            font-size: 13px;
          }

          .footer-col a {
            width: fit-content;
            min-height: 36px;
            margin-bottom: 4px;
            display: flex;
            align-items: center;
          }

          .footer-bottom-inner {
            padding: 20px 16px max(20px, env(safe-area-inset-bottom));
          }

          .footer-bottom span {
            font-size: 10px;
            line-height: 1.6;
          }

          .work-gallery-item-info {
            left: 14px;
            right: 14px;
            bottom: 14px;
          }

          .fullscreen {
            padding: max(12px, env(safe-area-inset-top)) 12px max(12px, env(safe-area-inset-bottom));
          }

          .fullscreen img,
          .fullscreen video {
            max-width: 100%;
            max-height: 88svh;
          }
        }

        @media (max-width: 380px) {
          .nav {
            padding-right: max(12px, env(safe-area-inset-right));
            padding-left: max(12px, env(safe-area-inset-left));
          }

          .nav-brand {
            font-size: 11px;
            letter-spacing: 0.06em;
          }

          .about-section,
          .contact-section,
          .services-section {
            padding-right: var(--page-gutter);
            padding-left: var(--page-gutter);
          }

          .footer-inner {
            padding-right: 16px;
            padding-left: 16px;
          }

          .footer-links-group {
            gap: 24px 12px;
          }

          .process-top-header,
          .team-top-header {
            padding-right: var(--page-gutter);
            padding-left: var(--page-gutter);
          }

          .process-merged-track {
            margin-left: 0;
            padding-left: var(--page-gutter);
          }

          .process-merged-track {
            margin-left: 0;
          }
        }

        @media (max-width: 600px) and (max-height: 700px) {
          .team-pinned-wrap {
            min-height: 560px;
          }

          .team-slide-img-wrap {
            height: clamp(160px, 25svh, 190px);
          }

          .process-pinned-wrap {
            min-height: 520px;
          }
        }

        @media (max-width: 900px) and (max-height: 500px) {
          .process-pinned-wrap,
          .team-pinned-wrap {
            height: 100svh;
            min-height: 320px;
            padding: 12px 0;
          }

          .process-top-header,
          .team-top-header {
            flex-direction: row;
            align-items: flex-end;
            margin-bottom: 8px;
          }

          .process-heading,
          .team-heading {
            font-size: clamp(1.35rem, 4vw, 2rem);
          }

          .process-scroll-hint {
            flex-shrink: 0;
          }

          .process-merged-track {
            height: clamp(160px, 55svh, 220px);
            margin-left: 18px;
          }

          .process-merged-panel {
            width: min(293.33px, 73.33svh);
          }

          .team-slide-img-wrap {
            height: clamp(120px, 32svh, 190px);
          }

          .team-slide-body {
            padding: 12px 14px;
          }

          .team-slide-role {
            font-size: 8px;
            letter-spacing: 0.12em;
          }

          .team-slide-name {
            font-size: 17px;
          }
        }

        @media (hover: none) {
          .service-card:hover,
          .team-slide-card:hover {
            transform: none;
          }

          .service-card:hover .service-media img,
          .service-card:hover .service-media video,
          .team-slide-card:hover .team-slide-img-wrap img {
            transform: none;
          }
        }

        /* Premium compact layout overrides */
        .nav-brand {
          font-size: 16px;
          letter-spacing: 0.16em;
        }

        .nav-links a {
          font-size: 11px;
          letter-spacing: 0.18em;
        }

        .about-section,
        .services-section,
        .light-showcase-section,
        .process-section,
        .team-scroll-section,
        .contact-section {
          padding-top: 64px;
          padding-bottom: 64px;
        }

        .services-grid {
          gap: 18px;
        }

        .service-card {
          min-height: 260px;
          padding: 16px;
          border-radius: 18px;
        }

        .service-card-content {
          padding: 16px;
        }

        .service-card h3 {
          font-size: 1.4rem;
        }

        .service-card p {
          font-size: 0.9rem;
          line-height: 1.6;
        }

        .light-showcase-section {
          padding-top: 62px;
        }

        .case-study-layout {
          gap: 22px;
        }

        .case-study-sidebar {
          width: min(320px, 30vw);
        }

        .case-study-tab {
          padding: 12px 12px 14px;
        }

        .case-study-tab-copy strong {
          font-size: 0.96rem;
        }

        .case-study-tab-copy small {
          font-size: 0.72rem;
        }

        .case-study-content {
          gap: 16px;
        }

        .team-scroll-section {
          padding-top: 58px;
          padding-bottom: 58px;
        }

        .team-scroll-viewport {
          margin-top: 14px;
        }

        .team-slide-card {
          min-height: 320px;
        }

        .team-slide-role {
          font-size: 0.7rem;
          letter-spacing: 0.12em;
        }

        .team-slide-name {
          font-size: 1.2rem;
        }

        .contact-form,
        .map-section {
          padding: 18px;
          border-radius: 20px;
        }

        .contact-form .form-group label {
          font-size: 0.72rem;
          letter-spacing: 0.08em;
        }

        .contact-form input,
        .contact-form textarea,
        .contact-form select {
          font-size: 0.95rem;
        }
      `}</style>
      <style>{`
        html {
          background: #0d0d0e;
        }

        body {
          background: transparent;
        }

        .bg {
          position: fixed;
          inset: 0;
          z-index: -1;
          overflow: hidden;
          pointer-events: none;
          background: #0d0d0e;
        }

        .o {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          will-change: transform;
        }

        .o1 {
          width: 62vw;
          height: 62vw;
          left: -18vw;
          top: 8vh;
          background: radial-gradient(circle, rgba(240,168,74,.24), transparent 66%);
          animation: drift1 26s ease-in-out infinite alternate;
          translate: 0 var(--bg-parallax-o1, 0px);
        }

        .o2 {
          width: 52vw;
          height: 52vw;
          right: -14vw;
          top: 46vh;
          background: radial-gradient(circle, rgba(70,140,205,.16), transparent 66%);
          animation: drift2 32s ease-in-out infinite alternate;
          translate: 0 var(--bg-parallax-o2, 0px);
        }

        .o3 {
          width: 44vw;
          height: 44vw;
          left: 28vw;
          bottom: -18vh;
          background: radial-gradient(circle, rgba(184,106,240,.12), transparent 66%);
          animation: drift1 38s ease-in-out infinite alternate-reverse;
        }

        @keyframes drift1 {
          to { transform: translate3d(9vw, 6vh, 0) scale(1.12); }
        }

        @keyframes drift2 {
          to { transform: translate3d(-8vw, -7vh, 0) scale(1.1); }
        }

        .bg .grid {
          position: absolute;
          inset: -72px 0 0;
          background-image:
            linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.04) 1px, transparent 1px);
          background-size: 72px 72px;
          -webkit-mask-image: radial-gradient(ellipse at 50% 38%, #000, transparent 72%);
          mask-image: radial-gradient(ellipse at 50% 38%, #000, transparent 72%);
          translate: 0 var(--bg-parallax-grid, 0px);
        }

        .motes {
          position: absolute;
          inset: 0;
        }

        .mote-pointer {
          position: absolute;
          width: 0;
          height: 0;
          transition: transform 180ms cubic-bezier(0.2, 0.7, 0.2, 1);
          will-change: transform;
        }

        .mote {
          position: absolute;
          top: 0;
          left: 0;
          width: 2px;
          height: 2px;
          border-radius: 50%;
          background: #ffe2b0;
          box-shadow: 0 0 6px #ffcf8a;
          opacity: 0;
          animation: mote linear infinite;
        }

        @keyframes mote {
          0% { transform: translate3d(0,0,0); opacity: 0; }
          15% { opacity: .75; }
          100% { transform: translate3d(var(--dx),-42vh,0); opacity: 0; }
        }

        .hero::after {
          content: "";
          position: absolute;
          top: 0;
          right: 0;
          width: 72%;
          height: 100%;
          z-index: 0;
          pointer-events: none;
          background: conic-gradient(
            from 196deg at 100% 0,
            transparent 0deg,
            rgba(255,217,160,.15) 10deg,
            transparent 20deg,
            rgba(255,217,160,.1) 31deg,
            transparent 43deg,
            rgba(255,217,160,.07) 56deg,
            transparent 70deg
          );
          -webkit-mask-image: linear-gradient(to bottom left, #000, transparent 78%);
          mask-image: linear-gradient(to bottom left, #000, transparent 78%);
        }

        #about,
        #services,
        #process,
        #team,
        #contact {
          position: relative;
          border-top: 1px solid rgba(255,255,255,.05);
        }

        #about::after,
        #services::after,
        #process::after,
        #team::after,
        #contact::after {
          content: "";
          position: absolute;
          top: -1px;
          left: 8%;
          width: 28%;
          height: 1px;
          z-index: 2;
          pointer-events: none;
          opacity: .7;
          background: linear-gradient(90deg, transparent, #f0a84a, transparent);
        }

        #about > .about-inner,
        #services > .services-header,
        #services > .services-grid,
        #process > .process-pinned-wrap,
        #team > .team-pinned-wrap,
        #contact > .contact-inner {
          position: relative;
          z-index: 1;
        }

        #about {
          background: radial-gradient(520px 380px at 82% 55%, rgba(240,168,74,.1), transparent 70%);
        }

        #process {
          background: rgba(8,8,8,.55);
          backdrop-filter: blur(2px);
          -webkit-backdrop-filter: blur(2px);
        }

        #team {
          background: rgba(8,8,8,.55);
          backdrop-filter: blur(2px);
          -webkit-backdrop-filter: blur(2px);
        }

        #contact {
          background:
            radial-gradient(520px 420px at 86% 42%, rgba(240,168,74,.16), transparent 70%),
            radial-gradient(circle at 86% 42%, transparent 8%, #0d0d0e 72%),
            repeating-radial-gradient(circle at 86% 42%, rgba(255,217,160,.09) 0 1px, transparent 1px 58px);
        }

        .process-merged-track {
          position: relative;
        }

        .process-merged-panel::before,
        .process-merged-panel::after {
          content: "";
          position: absolute;
          left: 0;
          width: 100%;
          height: 22px;
          z-index: 3;
          pointer-events: none;
          background:
            radial-gradient(ellipse 4px 6px at center, #080808 0 72%, rgba(240,168,74,.72) 82% 100%, transparent 110%)
              12px center / 28px 14px repeat-x,
            linear-gradient(180deg, rgba(31,23,14,.98), rgba(8,8,8,.98));
          border-color: rgba(240,168,74,.2);
        }

        .process-merged-panel::before {
          top: 0;
          border-bottom: 1px solid rgba(240,168,74,.2);
        }

        .process-merged-panel::after {
          bottom: 0;
          border-top: 1px solid rgba(240,168,74,.2);
        }

        .process-merged-panel {
          border-color: rgba(240,168,74,.28);
          border-radius: 10px;
          box-shadow:
            0 20px 48px rgba(0,0,0,.5),
            inset 0 0 0 1px rgba(255,217,160,.08);
        }

        .process-concept-full-img {
          inset: 22px 0;
          width: 100%;
          height: calc(100% - 44px);
        }

        .process-panel-content {
          padding-top: 38px;
          padding-bottom: 38px;
        }

        .team-slide-card,
        .service-card {
          background: linear-gradient(180deg, rgba(255,255,255,.06), rgba(255,255,255,.015));
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          box-shadow: inset 0 1px 0 rgba(255,255,255,.07);
        }

        .service-card,
        .team-slide-card,
        .service-media,
        .team-slide-img-wrap,
        .process-merged-panel,
        .work-gallery-item {
          box-shadow:
            0 36px 80px -36px rgba(0,0,0,.8),
            inset 0 1px 0 rgba(255,255,255,.09);
        }

        .section-heading,
        .about-heading,
        .contact-heading,
        .work-heading,
        .services-heading,
        .team-heading,
        .process-heading {
          text-shadow: 0 0 46px rgba(240,168,74,.14);
        }

        .contact-disclaimer,
        .footer-copy,
        .footer-bottom span,
        .footer-col p,
        .footer-col a,
        .footer-col h4,
        .team-slide-role,
        .form-group label {
          color: #b5b5b5;
        }

        h1,
        h2,
        h3,
        h4,
        h5,
        h6,
        h1 *,
        h2 *,
        h3 *,
        h4 *,
        h5 *,
        h6 * {
          font-family: Arial, Helvetica, sans-serif !important;
          font-style: normal !important;
          font-weight: 700 !important;
        }

        .section-heading,
        .about-heading,
        .contact-heading,
        .work-heading,
        .services-heading,
        .team-heading,
        .process-heading,
        .light-showcase-intro h2,
        .service-card h3 {
          font-size: clamp(1.5rem, 3vw, 2.5rem) !important;
          line-height: 1.12 !important;
          letter-spacing: -0.04em !important;
          text-wrap: balance;
        }

        @media (max-width: 700px) {
          .o3,
          .mote-pointer:nth-child(n+13) {
            display: none;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .o,
          .mote,
          .marquee-track,
          .marquee-item {
            animation: none;
            translate: none;
          }

          .mote-pointer {
            transition: none;
          }

          .marquee-item,
          .marquee-item img {
            transition: none;
          }

          .bg .grid {
            translate: none;
          }
        }
      `}</style>
    </>
  );
}