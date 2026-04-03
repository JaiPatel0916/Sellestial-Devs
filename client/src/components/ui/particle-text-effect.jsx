import { useEffect, useMemo, useRef } from "react";

class Particle {
  constructor() {
    this.pos = { x: 0, y: 0 };
    this.vel = { x: 0, y: 0 };
    this.acc = { x: 0, y: 0 };
    this.target = { x: 0, y: 0 };

    this.closeEnoughTarget = 100;
    this.maxSpeed = 1.0;
    this.maxForce = 0.1;
    this.snapDistance = 1.6;
    this.snapSpeed = 0.35;
    this.nearDamping = 0.88;
    this.farDamping = 0.97;
    this.particleSize = 10;
    this.isKilled = false;

    this.startColor = { r: 0, g: 0, b: 0 };
    this.targetColor = { r: 0, g: 0, b: 0 };
    this.colorWeight = 0;
    this.colorBlendRate = 0.01;
  }

  move() {
    const distance = Math.hypot(this.pos.x - this.target.x, this.pos.y - this.target.y);
    const currentSpeed = Math.hypot(this.vel.x, this.vel.y);

    if (distance <= this.snapDistance && currentSpeed <= this.snapSpeed) {
      this.pos.x = this.target.x;
      this.pos.y = this.target.y;
      this.vel.x = 0;
      this.vel.y = 0;
      this.acc.x = 0;
      this.acc.y = 0;
      return;
    }

    let proximityMult = 1;

    if (distance < this.closeEnoughTarget) {
      proximityMult = distance / this.closeEnoughTarget;
    }

    const towardsTarget = {
      x: this.target.x - this.pos.x,
      y: this.target.y - this.pos.y,
    };

    const magnitude = Math.hypot(towardsTarget.x, towardsTarget.y);
    if (magnitude > 0) {
      towardsTarget.x = (towardsTarget.x / magnitude) * this.maxSpeed * proximityMult;
      towardsTarget.y = (towardsTarget.y / magnitude) * this.maxSpeed * proximityMult;
    }

    const steer = {
      x: towardsTarget.x - this.vel.x,
      y: towardsTarget.y - this.vel.y,
    };

    const steerMagnitude = Math.hypot(steer.x, steer.y);
    if (steerMagnitude > 0) {
      steer.x = (steer.x / steerMagnitude) * this.maxForce;
      steer.y = (steer.y / steerMagnitude) * this.maxForce;
    }

    this.acc.x += steer.x;
    this.acc.y += steer.y;

    this.vel.x += this.acc.x;
    this.vel.y += this.acc.y;

    const nextSpeed = Math.hypot(this.vel.x, this.vel.y);
    if (nextSpeed > this.maxSpeed && nextSpeed > 0) {
      const speedScale = this.maxSpeed / nextSpeed;
      this.vel.x *= speedScale;
      this.vel.y *= speedScale;
    }

    if (distance < this.closeEnoughTarget * 0.45) {
      this.vel.x *= this.nearDamping;
      this.vel.y *= this.nearDamping;
    } else {
      this.vel.x *= this.farDamping;
      this.vel.y *= this.farDamping;
    }

    this.pos.x += this.vel.x;
    this.pos.y += this.vel.y;
    this.acc.x = 0;
    this.acc.y = 0;
  }

  draw(ctx, drawAsPoints) {
    if (this.colorWeight < 1.0) {
      this.colorWeight = Math.min(this.colorWeight + this.colorBlendRate, 1.0);
    }

    const currentColor = {
      r: Math.round(this.startColor.r + (this.targetColor.r - this.startColor.r) * this.colorWeight),
      g: Math.round(this.startColor.g + (this.targetColor.g - this.startColor.g) * this.colorWeight),
      b: Math.round(this.startColor.b + (this.targetColor.b - this.startColor.b) * this.colorWeight),
    };

    ctx.fillStyle = `rgb(${currentColor.r}, ${currentColor.g}, ${currentColor.b})`;

    if (drawAsPoints) {
      ctx.fillRect(this.pos.x, this.pos.y, 2, 2);
      return;
    }

    ctx.beginPath();
    ctx.arc(this.pos.x, this.pos.y, this.particleSize / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  kill(width, height) {
    if (this.isKilled) {
      return;
    }

    const randomPos = generateRandomPos(width / 2, height / 2, (width + height) / 2);
    this.target.x = randomPos.x;
    this.target.y = randomPos.y;

    this.startColor = {
      r: this.startColor.r + (this.targetColor.r - this.startColor.r) * this.colorWeight,
      g: this.startColor.g + (this.targetColor.g - this.startColor.g) * this.colorWeight,
      b: this.startColor.b + (this.targetColor.b - this.startColor.b) * this.colorWeight,
    };
    this.targetColor = { r: 0, g: 0, b: 0 };
    this.colorWeight = 0;

    this.isKilled = true;
  }
}

const DEFAULT_WORDS = ["HELLO", "21st.dev", "ParticleTextEffect", "BY", "KAINXU"];
const FONT_STACK = '"Trebuchet MS", "Avenir Next", "Segoe UI", sans-serif';

function generateRandomPos(x, y, mag) {
  const randomX = Math.random() * 1000;
  const randomY = Math.random() * 500;

  const direction = {
    x: randomX - x,
    y: randomY - y,
  };

  const magnitude = Math.hypot(direction.x, direction.y);
  if (magnitude > 0) {
    direction.x = (direction.x / magnitude) * mag;
    direction.y = (direction.y / magnitude) * mag;
  }

  return {
    x: x + direction.x,
    y: y + direction.y,
  };
}

function fitFontSize(ctx, text, maxWidth, startSize) {
  let fontSize = startSize;

  while (fontSize > 28) {
    ctx.font = `700 ${fontSize}px ${FONT_STACK}`;
    if (ctx.measureText(text).width <= maxWidth) {
      return fontSize;
    }
    fontSize -= 2;
  }

  return 28;
}

export function ParticleTextEffect({
  words = DEFAULT_WORDS,
  className = "",
  canvasClassName = "",
  showInstructions = true,
  fullscreen = false,
  drawAsPoints = true,
  pixelSteps = 6,
  wordDurationMs = 5200,
  settleRatioThreshold = 0.84,
  settleDistanceThreshold = 2.8,
  settleSpeedThreshold = 0.38,
  maxSettleWaitMs = 1600,
  maxParticles = Infinity,
  fontScale = 1,
  loopWords = true,
  onComplete,
}) {
  const canvasRef = useRef(null);
  const animationRef = useRef();
  const particlesRef = useRef([]);
  const wordIndexRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0, isPressed: false, isRightClick: false });
  const lastWordSwitchRef = useRef(0);
  const hasCompletedRef = useRef(false);

  const safeWords = useMemo(
    () => (Array.isArray(words) && words.length > 0 ? words : DEFAULT_WORDS),
    [words]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return undefined;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return undefined;
    }

    const offscreenCanvas = document.createElement("canvas");
    const offscreenCtx = offscreenCanvas.getContext("2d", { willReadFrequently: true });
    if (!offscreenCtx) {
      return undefined;
    }
    const normalizedFontScale =
      Number.isFinite(fontScale) ? Math.min(Math.max(fontScale, 0.65), 1.35) : 1;

    const sizeCanvas = () => {
      const maxWidth = 1000;
      const maxHeight = 500;
      const viewportWidth = window.visualViewport?.width || window.innerWidth;
      const viewportHeight = window.visualViewport?.height || window.innerHeight;
      const width = fullscreen
        ? Math.max(viewportWidth, 320)
        : Math.min(Math.max(viewportWidth - 32, 320), maxWidth);
      const height = fullscreen
        ? Math.max(viewportHeight, 220)
        : Math.min(Math.max(viewportHeight * 0.48, 220), maxHeight);
      canvas.width = Math.floor(width);
      canvas.height = Math.floor(height);
      offscreenCanvas.width = canvas.width;
      offscreenCanvas.height = canvas.height;
    };

    const nextWord = (word) => {
      offscreenCtx.clearRect(0, 0, canvas.width, canvas.height);
      offscreenCtx.fillStyle = "white";
      offscreenCtx.textAlign = "center";
      offscreenCtx.textBaseline = "middle";
      const initialFontSize =
        Math.min(canvas.width * 0.32, canvas.height * 0.36) * normalizedFontScale;
      const fontSize = fitFontSize(offscreenCtx, word, canvas.width * 0.9, initialFontSize);
      offscreenCtx.font = `700 ${fontSize}px ${FONT_STACK}`;
      offscreenCtx.fillText(word, canvas.width / 2, canvas.height / 2);

      const imageData = offscreenCtx.getImageData(0, 0, canvas.width, canvas.height);
      const pixels = imageData.data;

      const newColor = {
        r: Math.random() * 255,
        g: Math.random() * 255,
        b: Math.random() * 255,
      };

      const particles = particlesRef.current;
      let particleIndex = 0;

      const coordsIndexes = [];
      for (let i = 0; i < pixels.length; i += pixelSteps * 4) {
        coordsIndexes.push(i);
      }

      for (let i = coordsIndexes.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [coordsIndexes[i], coordsIndexes[j]] = [coordsIndexes[j], coordsIndexes[i]];
      }

      for (const coordIndex of coordsIndexes) {
        if (particleIndex >= maxParticles) {
          break;
        }

        const alpha = pixels[coordIndex + 3];
        if (alpha <= 0) {
          continue;
        }

        const x = (coordIndex / 4) % canvas.width;
        const y = Math.floor(coordIndex / 4 / canvas.width);

        let particle;

        if (particleIndex < particles.length) {
          particle = particles[particleIndex];
          particle.isKilled = false;
          particleIndex += 1;
        } else {
          particle = new Particle();

          const randomPos = generateRandomPos(canvas.width / 2, canvas.height / 2, (canvas.width + canvas.height) / 2);
          particle.pos.x = randomPos.x;
          particle.pos.y = randomPos.y;

          particle.maxSpeed = Math.random() * 3 + 7;
          particle.maxForce = particle.maxSpeed * 0.12;
          particle.closeEnoughTarget = Math.random() * 18 + 48;
          particle.snapDistance = Math.random() * 1.2 + 1.8;
          particle.snapSpeed = Math.random() * 0.25 + 0.35;
          particle.nearDamping = Math.random() * 0.06 + 0.86;
          particle.farDamping = Math.random() * 0.02 + 0.965;
          particle.particleSize = Math.random() * 6 + 6;
          particle.colorBlendRate = Math.random() * 0.0275 + 0.0025;

          particles.push(particle);
          particleIndex += 1;
        }

        particle.startColor = {
          r: particle.startColor.r + (particle.targetColor.r - particle.startColor.r) * particle.colorWeight,
          g: particle.startColor.g + (particle.targetColor.g - particle.startColor.g) * particle.colorWeight,
          b: particle.startColor.b + (particle.targetColor.b - particle.startColor.b) * particle.colorWeight,
        };
        particle.targetColor = newColor;
        particle.colorWeight = 0;
        particle.target.x = x;
        particle.target.y = y;
      }

      for (let i = particleIndex; i < particles.length; i += 1) {
        particles[i].kill(canvas.width, canvas.height);
      }
    };

    const animate = (timestamp = 0) => {
      if (!ctx) {
        return;
      }

      if (lastWordSwitchRef.current === 0) {
        lastWordSwitchRef.current = timestamp;
      }

      const particles = particlesRef.current;
      let activeParticles = 0;
      let settledParticles = 0;
      ctx.fillStyle = "rgba(0, 0, 0, 0.1)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const particle = particles[i];
        particle.move();
        particle.draw(ctx, drawAsPoints);

        if (!particle.isKilled) {
          activeParticles += 1;
          const targetDistance = Math.hypot(particle.target.x - particle.pos.x, particle.target.y - particle.pos.y);
          const particleSpeed = Math.hypot(particle.vel.x, particle.vel.y);
          if (targetDistance <= settleDistanceThreshold && particleSpeed <= settleSpeedThreshold) {
            settledParticles += 1;
          }
        }

        if (
          particle.isKilled &&
          (particle.pos.x < 0 || particle.pos.x > canvas.width || particle.pos.y < 0 || particle.pos.y > canvas.height)
        ) {
          particles.splice(i, 1);
        }
      }

      if (mouseRef.current.isPressed && mouseRef.current.isRightClick) {
        particles.forEach((particle) => {
          const distance = Math.hypot(particle.pos.x - mouseRef.current.x, particle.pos.y - mouseRef.current.y);
          if (distance < 50) {
            particle.kill(canvas.width, canvas.height);
          }
        });
      }

      const settledRatio = activeParticles > 0 ? settledParticles / activeParticles : 1;
      const wordElapsedMs = timestamp - lastWordSwitchRef.current;
      const reachedMinWordDuration = wordElapsedMs >= wordDurationMs;
      const reachedMaxWordDuration = wordElapsedMs >= wordDurationMs + maxSettleWaitMs;
      const settledEnough = settledRatio >= settleRatioThreshold;

      if (safeWords.length > 0 && reachedMinWordDuration && (settledEnough || reachedMaxWordDuration)) {
        lastWordSwitchRef.current = timestamp;

        if (wordIndexRef.current >= safeWords.length - 1) {
          if (loopWords) {
            wordIndexRef.current = 0;
            nextWord(safeWords[wordIndexRef.current]);
          } else if (!hasCompletedRef.current) {
            hasCompletedRef.current = true;
            if (typeof onComplete === "function") {
              onComplete();
            }
          }
        } else {
          wordIndexRef.current += 1;
          nextWord(safeWords[wordIndexRef.current]);
        }
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    wordIndexRef.current = 0;
    hasCompletedRef.current = false;
    lastWordSwitchRef.current = 0;
    particlesRef.current = [];

    sizeCanvas();
    nextWord(safeWords[0]);
    animationRef.current = requestAnimationFrame(animate);

    const handleResize = () => {
      sizeCanvas();
      nextWord(safeWords[wordIndexRef.current] || safeWords[0]);
    };

    const handleMouseDown = (event) => {
      mouseRef.current.isPressed = true;
      mouseRef.current.isRightClick = event.button === 2;
      const rect = canvas.getBoundingClientRect();
      mouseRef.current.x = event.clientX - rect.left;
      mouseRef.current.y = event.clientY - rect.top;
    };

    const handleMouseUp = () => {
      mouseRef.current.isPressed = false;
      mouseRef.current.isRightClick = false;
    };

    const handleMouseMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current.x = event.clientX - rect.left;
      mouseRef.current.y = event.clientY - rect.top;
    };

    const handleContextMenu = (event) => {
      event.preventDefault();
    };

    window.addEventListener("resize", handleResize);
    canvas.addEventListener("mousedown", handleMouseDown);
    canvas.addEventListener("mouseup", handleMouseUp);
    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("contextmenu", handleContextMenu);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      window.removeEventListener("resize", handleResize);
      canvas.removeEventListener("mousedown", handleMouseDown);
      canvas.removeEventListener("mouseup", handleMouseUp);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("contextmenu", handleContextMenu);
    };
  }, [
    drawAsPoints,
    fontScale,
    fullscreen,
    loopWords,
    maxParticles,
    maxSettleWaitMs,
    onComplete,
    pixelSteps,
    safeWords,
    settleDistanceThreshold,
    settleRatioThreshold,
    settleSpeedThreshold,
    wordDurationMs,
  ]);

  const containerBaseClass = fullscreen
    ? "flex h-[100dvh] w-screen flex-col items-center justify-center bg-black p-0"
    : "flex min-h-screen flex-col items-center justify-center bg-black p-4";
  const canvasBaseClass = fullscreen
    ? "block h-full w-full"
    : "rounded-lg border border-gray-800 shadow-2xl";
  const canvasStyle = fullscreen ? { width: "100%", height: "100%" } : { maxWidth: "100%", height: "auto" };

  return (
    <div className={`${containerBaseClass} ${className}`.trim()}>
      <canvas
        ref={canvasRef}
        className={`${canvasBaseClass} ${canvasClassName}`.trim()}
        style={canvasStyle}
      />
      {showInstructions ? (
        <div className="mt-4 max-w-md text-center text-sm text-white">
          <p className="mb-2">Particle Text Effect</p>
          <p className="text-xs text-gray-400">
            Right-click and hold while moving mouse to destroy particles. Words change automatically.
          </p>
        </div>
      ) : null}
    </div>
  );
}

export default ParticleTextEffect;
