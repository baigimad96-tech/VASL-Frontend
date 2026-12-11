import React, { useEffect, useRef } from "react";

const MAX_PARTICLES = 140;
const glitterColors = ["#15120d", "#d2a85e", "#f0d7a2", "#fffaf3"];

export default function CursorGlitter() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const supportsPointerHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!canvas || !supportsPointerHover || prefersReducedMotion) return undefined;

    const context = canvas.getContext("2d");
    if (!context) return undefined;

    const particles = [];
    let frame = 0;
    let lastFrameTime = 0;
    let previousPoint = null;
    let pixelRatio = 1;

    const resizeCanvas = () => {
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * pixelRatio);
      canvas.height = Math.round(window.innerHeight * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const render = (time) => {
      frame = 0;
      const elapsed = lastFrameTime
        ? Math.min((time - lastFrameTime) / 16.67, 2)
        : 1;
      lastFrameTime = time;
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index];
        particle.life -= elapsed / 60;
        particle.x += particle.vx * elapsed;
        particle.y += particle.vy * elapsed;
        particle.vx *= 0.985;
        particle.vy *= 0.985;

        if (particle.life <= 0) {
          particles.splice(index, 1);
          continue;
        }

        context.globalAlpha = particle.life / particle.maxLife;
        context.fillStyle = particle.color;
        context.shadowColor = particle.color;
        context.shadowBlur = particle.color === "#15120d" ? 0 : 5;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        context.fill();

        if (particle.sparkle) {
          context.fillRect(
            particle.x - particle.size * 2,
            particle.y - 0.25,
            particle.size * 4,
            0.5,
          );
          context.fillRect(
            particle.x - 0.25,
            particle.y - particle.size * 2,
            0.5,
            particle.size * 4,
          );
        }
      }

      context.globalAlpha = 1;
      context.shadowBlur = 0;
      if (particles.length) frame = window.requestAnimationFrame(render);
      else lastFrameTime = 0;
    };

    const handlePointerMove = (event) => {
      const point = { x: event.clientX, y: event.clientY };
      if (!previousPoint) {
        previousPoint = point;
        return;
      }

      const deltaX = point.x - previousPoint.x;
      const deltaY = point.y - previousPoint.y;
      const distance = Math.hypot(deltaX, deltaY);
      const steps = Math.min(12, Math.max(1, Math.ceil(distance / 5)));
      const directionX = distance ? deltaX / distance : 0;
      const directionY = distance ? deltaY / distance : 0;
      const perpendicularX = -directionY;
      const perpendicularY = directionX;

      for (let step = 1; step <= steps; step += 1) {
        const progress = step / steps;
        const spread = (Math.random() - 0.5) * 7;
        const colorRoll = Math.random();
        const color = colorRoll < 0.15
          ? glitterColors[0]
          : glitterColors[1 + Math.floor(Math.random() * 3)];
        particles.push({
          x: previousPoint.x + deltaX * progress + perpendicularX * spread,
          y: previousPoint.y + deltaY * progress + perpendicularY * spread,
          vx: -directionX * (0.12 + Math.random() * 0.16) +
            perpendicularX * (Math.random() - 0.5) * 0.2,
          vy: -directionY * (0.12 + Math.random() * 0.16) +
            perpendicularY * (Math.random() - 0.5) * 0.2,
          size: 0.9 + Math.random() * 1.45,
          life: 0.45 + Math.random() * 0.4,
          maxLife: 0.85,
          color,
          sparkle: color !== glitterColors[0] && Math.random() < 0.28,
        });
      }

      if (particles.length > MAX_PARTICLES) {
        particles.splice(0, particles.length - MAX_PARTICLES);
      }

      previousPoint = point;
      if (!frame) frame = window.requestAnimationFrame(render);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("pointermove", handlePointerMove);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas aria-hidden="true" className="cursor-glitter" ref={canvasRef} />;
}
