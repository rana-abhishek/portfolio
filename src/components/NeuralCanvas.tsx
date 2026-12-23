"use client";

import { useEffect, useRef } from "react";

export function NeuralCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let prefersReducedMotion = motionQuery.matches;
    let isVisible = true;
    let tabHidden = document.hidden;
    const root = document.documentElement;
    let isDark = root.getAttribute("data-theme") === "dark";
    let rect = canvas.getBoundingClientRect();

    let animationId = 0;
    let width = 0;
    let height = 0;
    const mouse = { x: -9999, y: -9999 };

    const nodes = Array.from({ length: 28 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00038,
      vy: (Math.random() - 0.5) * 0.00038,
      r: 1.5 + Math.random() * 1.2,
    }));

    const resize = () => {
      rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    const refreshRect = () => {
      rect = canvas.getBoundingClientRect();
    };

    // Skip layout reads while the canvas is offscreen; the rect is refreshed on re-entry.
    const onScroll = () => {
      if (isVisible) refreshRect();
    };

    const shouldAnimate = () => !prefersReducedMotion && isVisible && !tabHidden;

    const start = () => {
      if (!animationId && shouldAnimate()) animationId = requestAnimationFrame(draw);
    };

    const stop = () => {
      if (animationId) cancelAnimationFrame(animationId);
      animationId = 0;
    };

    const onVisibility = () => {
      tabHidden = document.hidden;
      if (tabHidden) stop();
      else start();
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      if (prefersReducedMotion) {
        stop();
        draw();
      } else {
        start();
      }
    };

    const themeObserver = new MutationObserver(() => {
      isDark = root.getAttribute("data-theme") === "dark";
      if (!animationId) draw();
    });
    themeObserver.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (!animationId) draw();
    });
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) {
        refreshRect();
        start();
      } else {
        stop();
      }
    });
    intersectionObserver.observe(canvas);

    resize();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    motionQuery.addEventListener("change", onMotionChange);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const lineBase = isDark ? "148, 163, 184" : "36, 74, 192";
      const accentRgb = isDark ? "96, 165, 250" : "36, 74, 192";

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!prefersReducedMotion) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > 1) n.vx *= -1;
          if (n.y < 0 || n.y > 1) n.vy *= -1;
        }

        const px = n.x * width;
        const py = n.y * height;

        const dxMouse = mouse.x - px;
        const dyMouse = mouse.y - py;
        const distMouseSq = dxMouse * dxMouse + dyMouse * dyMouse;
        const nearMouse = distMouseSq < 160 * 160;
        const distMouse = nearMouse ? Math.sqrt(distMouseSq) : Infinity;

        if (distMouse < 160 && distMouse > 1) {
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(${accentRgb}, ${0.28 * (1 - distMouse / 160)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const mx = m.x * width;
          const my = m.y * height;
          const ddx = px - mx;
          const ddy = py - my;
          const distSq = ddx * ddx + ddy * ddy;
          if (distSq < 140 * 140) {
            const dist = Math.sqrt(distSq);
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(mx, my);
            ctx.strokeStyle = `rgba(${lineBase}, ${0.14 * (1 - dist / 140)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(px, py, n.r, 0, Math.PI * 2);
        ctx.fillStyle =
          distMouse < 160
            ? `rgba(${accentRgb}, 0.85)`
            : `rgba(${lineBase}, 0.35)`;
        ctx.fill();
      }

      if (shouldAnimate()) {
        animationId = requestAnimationFrame(draw);
      } else {
        animationId = 0;
      }
    };

    draw();

    return () => {
      stop();
      themeObserver.disconnect();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener("change", onMotionChange);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-70"
    />
  );
}
