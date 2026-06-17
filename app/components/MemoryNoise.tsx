"use client";

import { useEffect, useRef } from "react";

export default function MemoryNoise() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;

    let w = window.innerWidth;
    let h = window.innerHeight;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
    };

    resize();
    window.addEventListener("resize", resize);

    let t = 0;
    let intensity = 0;

    window.addEventListener("custom-search", () => {
      intensity = 1;
    });

    const draw = () => {
      // 부드러운 잔상 (중요: 철가루 느낌 제거 핵심)
      ctx.fillStyle = `rgba(255,255,255,0.10)`;
      ctx.fillRect(0, 0, w, h);

      const image = ctx.createImageData(w, h);
      const data = image.data;

      for (let y = 0; y < h; y += 4) {
        for (let x = 0; x < w; x += 4) {

          // 부드러운 그래픽 노이즈
          const n =
            Math.sin(x * 0.01 + t) *
            Math.cos(y * 0.01 - t);

          const wave =
            Math.sin((x + y) * 0.005 + t * 2);

          let value = n + wave;

          // 🔥 검색 시 살짝만 변화
          value += intensity * 0.3;

          const shade = value > 0.3 ? 0 : 255;

          const i = (y * w + x) * 4;

          data[i] = shade;
          data[i + 1] = shade;
          data[i + 2] = shade;
          data[i + 3] = 120; // 더 부드럽게
        }
      }

      ctx.putImageData(image, 0, 0);

      // 서서히 원래 상태로
      intensity *= 0.92;

      t += 0.008;

      requestAnimationFrame(draw);
    };

    draw();

    return () => window.removeEventListener("resize", resize);
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 z-0" />;
}