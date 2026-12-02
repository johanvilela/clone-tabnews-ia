"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// O confete é decorativo: fica fora do bundle inicial e só é baixado no
// cliente, quando (e se) for realmente exibido.
const Confetti = dynamic(() => import("react-confetti"), { ssr: false });

const CONFETTI_COLORS = [
  "#2f6f4f",
  "#3f8f63",
  "#f2b134",
  "#e07a3f",
  "#26547c",
  "#7fb069",
  "#f4f1de",
];

const INITIAL_VELOCITY_Y = { min: 4, max: 12 };

type Size = {
  width: number;
  height: number;
};

export default function ConfettiBurst() {
  const [size, setSize] = useState<Size | null>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!visible) return;

    // Quem pediu menos movimento no sistema não deve receber a animação.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(false);
      return;
    }

    const updateSize = () => {
      setSize((current) =>
        current !== null &&
        current.width === window.innerWidth &&
        current.height === window.innerHeight
          ? current
          : { width: window.innerWidth, height: window.innerHeight },
      );
    };

    updateSize();
    window.addEventListener("resize", updateSize);

    return () => window.removeEventListener("resize", updateSize);
  }, [visible]);

  if (!visible || size === null) return null;

  return (
    <div className="confetti-layer" aria-hidden="true">
      <Confetti
        width={size.width}
        height={size.height}
        numberOfPieces={350}
        recycle={false}
        gravity={0.22}
        initialVelocityY={INITIAL_VELOCITY_Y}
        tweenDuration={4000}
        colors={CONFETTI_COLORS}
        onConfettiComplete={() => setVisible(false)}
      />
    </div>
  );
}
