import { ArrowLeft, Home } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const STICK_FIGURES = [
  {
    top: "0%",
    src: "https://raw.githubusercontent.com/RicardoYare/imagenes/9ef29f5bbe075b1d1230a996d87bca313b9b6a63/sticks/stick0.svg",
    rotateBase: -90,
    speedX: 1500,
    speedRotation: 0,
  },
  {
    top: "10%",
    src: "https://raw.githubusercontent.com/RicardoYare/imagenes/9ef29f5bbe075b1d1230a996d87bca313b9b6a63/sticks/stick1.svg",
    rotateBase: 0,
    speedX: 3000,
    speedRotation: 2000,
  },
  {
    top: "20%",
    src: "https://raw.githubusercontent.com/RicardoYare/imagenes/9ef29f5bbe075b1d1230a996d87bca313b9b6a63/sticks/stick2.svg",
    rotateBase: 0,
    speedX: 5000,
    speedRotation: 1000,
  },
  {
    top: "25%",
    src: "https://raw.githubusercontent.com/RicardoYare/imagenes/9ef29f5bbe075b1d1230a996d87bca313b9b6a63/sticks/stick0.svg",
    rotateBase: 0,
    speedX: 2500,
    speedRotation: 1500,
  },
  {
    top: "35%",
    src: "https://raw.githubusercontent.com/RicardoYare/imagenes/9ef29f5bbe075b1d1230a996d87bca313b9b6a63/sticks/stick0.svg",
    rotateBase: 0,
    speedX: 2000,
    speedRotation: 300,
  },
  {
    bottom: "5%",
    src: "https://raw.githubusercontent.com/RicardoYare/imagenes/9ef29f5bbe075b1d1230a996d87bca313b9b6a63/sticks/stick3.svg",
    rotateBase: 0,
    speedX: 0,
    speedRotation: 0,
  },
];

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export default function NotFoundPage() {
  return (
    <div className="relative flex h-screen w-full items-center justify-center overflow-hidden bg-black">
      <MessageDisplay />
      <CharactersAnimation />
      <CircleAnimation />
    </div>
  );
}

function MessageDisplay() {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const delay = prefersReducedMotion() ? 120 : 1200;
    const timer = window.setTimeout(() => setIsVisible(true), delay);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="pointer-events-none absolute z-[100] flex h-[90%] w-[90%] flex-col items-center justify-center">
      <div
        className={`flex max-w-3xl flex-col items-center transition-opacity duration-500 ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="m-[1%] text-[30px] font-semibold text-black sm:text-[35px]">Page Not Found</div>
        <div className="m-[1%] text-[64px] font-bold leading-none text-black sm:text-[80px]">404</div>
        <div className="m-[1%] w-[78%] min-w-[40%] text-center text-[14px] text-black sm:text-[15px]">
          The page you are looking for might have been removed, had its name changed, or is
          temporarily unavailable.
        </div>
        <div className="pointer-events-auto mt-8 flex flex-wrap justify-center gap-4 sm:gap-6">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="group inline-flex items-center gap-2 border-2 border-black px-6 py-2 text-base font-medium text-black transition-all duration-300 ease-in-out hover:scale-105 hover:bg-black hover:text-white"
          >
            <ArrowLeft size={20} className="transition-transform group-hover:-translate-x-0.5" />
            Go Back
          </button>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="group inline-flex items-center gap-2 bg-black px-6 py-2 text-base font-medium text-white transition-all duration-300 ease-in-out hover:scale-105 hover:bg-gray-900"
          >
            <Home size={20} className="transition-transform group-hover:translate-y-[-1px]" />
            Go Home
          </button>
        </div>
      </div>
    </div>
  );
}

function CharactersAnimation() {
  const reduceMotion = prefersReducedMotion();
  const figures = useMemo(() => STICK_FIGURES, []);

  return (
    <div className="absolute h-[95%] w-[99%]" aria-hidden>
      <style>{`
        @keyframes pnf-move-x {
          from { transform: translateX(0); }
          to { transform: translateX(-120vw); }
        }
        @keyframes pnf-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(-360deg); }
        }
      `}</style>
      {figures.map((figure, index) => {
        const moving = figure.speedX > 0 && !reduceMotion;
        const rotating = figure.speedRotation > 0 && !reduceMotion;

        return (
          <div
            key={`${figure.src}-${index}`}
            className="absolute"
            style={{
              top: figure.top,
              bottom: figure.bottom,
              left: moving ? "100%" : "2%",
              width: "18%",
              height: "18%",
              animation: moving ? `pnf-move-x ${figure.speedX}ms linear forwards` : undefined,
              willChange: moving ? "transform,left" : "auto",
            }}
          >
            <img
              src={figure.src}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-contain"
              style={{
                transform: `rotate(${figure.rotateBase}deg)`,
                animation: rotating ? `pnf-spin ${figure.speedRotation}ms linear infinite` : undefined,
                willChange: rotating ? "transform" : "auto",
              }}
            />
          </div>
        );
      })}
    </div>
  );
}

function CircleAnimation() {
  const canvasRef = useRef(null);
  const rafRef = useRef();
  const circlesRef = useRef([]);
  const startAtRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return undefined;
    }

    const context = canvas.getContext("2d");
    if (!context) {
      return undefined;
    }

    const reduceMotion = prefersReducedMotion();
    const maxDuration = reduceMotion ? 900 : 5200;

    const createCircles = (width, height) => {
      const count = reduceMotion ? 120 : Math.min(300, Math.max(180, Math.floor(width / 6)));
      const minX = width * 1.2;
      const maxX = width * 3;
      const minY = height * -0.2;
      const maxY = height;
      const baseSize = width / 1000;

      const next = [];
      for (let index = 0; index < count; index += 1) {
        next.push({
          x: minX + Math.random() * (maxX - minX),
          y: minY + Math.random() * (maxY - minY),
          size: baseSize,
        });
      }
      circlesRef.current = next;
    };

    const resize = () => {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const width = Math.max(1, window.innerWidth);
      const height = Math.max(1, window.innerHeight);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      createCircles(width, height);
      startAtRef.current = performance.now();
    };

    const draw = (now) => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const elapsed = now - startAtRef.current;
      const earlyPhase = elapsed < 900;
      const slowPhase = elapsed >= 900 && elapsed < maxDuration;
      const distanceX = width / 70;
      const growthRate = width / 500;

      context.clearRect(0, 0, width, height);
      context.fillStyle = "white";

      circlesRef.current.forEach((circle) => {
        if (earlyPhase) {
          circle.x -= distanceX;
          circle.size += growthRate;
        } else if (slowPhase) {
          circle.x -= distanceX * 0.02;
          circle.size += growthRate * 0.2;
        }

        context.beginPath();
        context.arc(circle.x, circle.y, circle.size, 0, Math.PI * 2);
        context.fill();
      });

      if (elapsed < maxDuration) {
        rafRef.current = requestAnimationFrame(draw);
      }
    };

    resize();
    rafRef.current = requestAnimationFrame(draw);
    window.addEventListener("resize", resize, { passive: true });

    return () => {
      window.removeEventListener("resize", resize);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return <canvas ref={canvasRef} className="h-full w-full" aria-hidden />;
}
