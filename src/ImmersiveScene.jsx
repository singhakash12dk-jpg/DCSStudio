import { useEffect, useRef } from "react";

function ImmersiveScene() {
  const railRef = useRef(null);

  useEffect(() => {
    const updateScroll = () => {
      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollableHeight > 0
        ? Math.min(1, Math.max(0, window.scrollY / scrollableHeight))
        : 0;

      if (railRef.current) {
        railRef.current.style.transform = `scaleY(${progress})`;
      }
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll);

    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, []);

  return (
    <>
      <div className="immersive-scene" aria-hidden="true" />
      <div className="immersive-progress" aria-hidden="true">
        <span ref={railRef} />
      </div>
    </>
  );
}

export default ImmersiveScene;
