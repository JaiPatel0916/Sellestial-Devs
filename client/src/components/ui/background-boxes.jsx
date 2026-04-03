import { memo, useEffect, useId, useRef } from "react";
import { cn } from "@/lib/utils";

const GRID_COLS = 150;
const GRID_ROWS = 100;
const CELL_WIDTH = 64;
const CELL_HEIGHT = 32;
const WORLD_WIDTH = GRID_COLS * CELL_WIDTH;
const WORLD_HEIGHT = GRID_ROWS * CELL_HEIGHT;
const HOVER_FADE_MS = 2000;

const COLORS = [
  "rgb(125 211 252)",
  "rgb(249 168 212)",
  "rgb(134 239 172)",
  "rgb(253 224 71)",
  "rgb(252 165 165)",
  "rgb(216 180 254)",
  "rgb(147 197 253)",
  "rgb(165 180 252)",
  "rgb(196 181 253)",
];

const randomColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];

export const BoxesCore = ({ className, ...rest }) => {
  const uid = useId().replace(/:/g, "");
  const linePatternId = `${uid}-grid-lines`;
  const plusPatternId = `${uid}-grid-plus`;

  const gridRef = useRef(null);
  const svgRef = useRef(null);
  const highlightsRef = useRef(null);
  const activeKeyRef = useRef("");
  const lastCellRef = useRef(null);
  const highlightMapRef = useRef(new Map());

  useEffect(() => {
    const grid = gridRef.current;
    const svg = svgRef.current;
    const highlightsLayer = highlightsRef.current;
    if (!grid || !svg || !highlightsLayer) {
      return undefined;
    }

    const highlightMap = highlightMapRef.current;

    const showHighlight = (key, col, row) => {
      let entry = highlightMap.get(key);
      if (!entry) {
        const el = document.createElement("span");
        el.setAttribute("aria-hidden", "true");
        el.style.position = "absolute";
        el.style.left = `${col * CELL_WIDTH + 1}px`;
        el.style.top = `${row * CELL_HEIGHT + 1}px`;
        el.style.width = `${CELL_WIDTH - 1}px`;
        el.style.height = `${CELL_HEIGHT - 1}px`;
        el.style.pointerEvents = "none";
        el.style.background = randomColor();
        el.style.opacity = "1";
        el.style.willChange = "opacity";
        highlightsLayer.appendChild(el);
        entry = { el, timeout: undefined };
        highlightMap.set(key, entry);
      }

      if (entry.timeout) {
        window.clearTimeout(entry.timeout);
        entry.timeout = undefined;
      }

      entry.el.style.transition = "none";
      entry.el.style.opacity = "1";
      requestAnimationFrame(() => {
        entry.el.style.transition = `opacity ${HOVER_FADE_MS}ms linear`;
      });
    };

    const fadeHighlight = (key) => {
      const entry = highlightMap.get(key);
      if (!entry) {
        return;
      }

      entry.el.style.opacity = "0";
      if (entry.timeout) {
        window.clearTimeout(entry.timeout);
      }
      entry.timeout = window.setTimeout(() => {
        entry.el.remove();
        highlightMap.delete(key);
      }, HOVER_FADE_MS + 60);
    };

    const getCellFromPointer = (event) => {
      const ctm = svg.getScreenCTM();
      if (!ctm) {
        return null;
      }

      const PointCtor = window.DOMPoint || window.DOMPointReadOnly;
      if (!PointCtor) {
        return null;
      }

      const localPoint = new PointCtor(event.clientX, event.clientY).matrixTransform(ctm.inverse());
      if (localPoint.x < 0 || localPoint.y < 0 || localPoint.x > WORLD_WIDTH || localPoint.y > WORLD_HEIGHT) {
        return null;
      }

      const col = Math.floor(localPoint.x / CELL_WIDTH);
      const row = Math.floor(localPoint.y / CELL_HEIGHT);
      if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) {
        return null;
      }

      return { col, row };
    };

    const cellsBetween = (from, to) => {
      const dx = to.col - from.col;
      const dy = to.row - from.row;
      const steps = Math.max(Math.abs(dx), Math.abs(dy));
      if (steps === 0) {
        return [to];
      }

      const cells = [];
      for (let i = 1; i <= steps; i += 1) {
        cells.push({
          col: Math.round(from.col + (dx * i) / steps),
          row: Math.round(from.row + (dy * i) / steps),
        });
      }
      return cells;
    };

    const activateAtPointer = (event) => {
      const cell = getCellFromPointer(event);
      if (!cell) {
        return;
      }

      const path = lastCellRef.current ? cellsBetween(lastCellRef.current, cell) : [cell];
      const trailCells = path.length > 1 ? path.slice(0, -1) : [];

      trailCells.forEach((trailCell) => {
        const trailKey = `${trailCell.col}:${trailCell.row}`;
        if (trailKey === activeKeyRef.current) {
          return;
        }
        showHighlight(trailKey, trailCell.col, trailCell.row);
        fadeHighlight(trailKey);
      });

      const key = `${cell.col}:${cell.row}`;
      if (activeKeyRef.current === key) {
        lastCellRef.current = cell;
        return;
      }

      if (activeKeyRef.current) {
        fadeHighlight(activeKeyRef.current);
      }

      activeKeyRef.current = key;
      showHighlight(key, cell.col, cell.row);
      lastCellRef.current = cell;
    };

    const onPointerMove = (event) => activateAtPointer(event);
    const onPointerDown = (event) => activateAtPointer(event);
    const onPointerEnter = (event) => activateAtPointer(event);
    const onPointerLeave = () => {
      if (activeKeyRef.current) {
        fadeHighlight(activeKeyRef.current);
        activeKeyRef.current = "";
      }
      lastCellRef.current = null;
    };

    svg.addEventListener("pointermove", onPointerMove, { passive: true });
    svg.addEventListener("pointerdown", onPointerDown, { passive: true });
    svg.addEventListener("pointerenter", onPointerEnter, { passive: true });
    svg.addEventListener("pointerleave", onPointerLeave, { passive: true });

    return () => {
      svg.removeEventListener("pointermove", onPointerMove);
      svg.removeEventListener("pointerdown", onPointerDown);
      svg.removeEventListener("pointerenter", onPointerEnter);
      svg.removeEventListener("pointerleave", onPointerLeave);

      highlightMap.forEach((entry) => {
        if (entry.timeout) {
          window.clearTimeout(entry.timeout);
        }
        entry.el.remove();
      });
      highlightMap.clear();
      activeKeyRef.current = "";
      lastCellRef.current = null;
    };
  }, []);

  return (
    <div
      style={{
        transform:
          "translate(-40%,-60%) skewX(-48deg) skewY(14deg) scale(0.675) rotate(0deg) translateZ(0)",
      }}
      className={cn(
        "absolute left-1/4 -top-1/4 z-0 flex h-full w-full -translate-x-1/2 -translate-y-1/2 p-4",
        className
      )}
      {...rest}
    >
      <div ref={gridRef} className="relative" style={{ width: `${WORLD_WIDTH}px`, height: `${WORLD_HEIGHT}px` }}>
        <svg
          ref={svgRef}
          width={WORLD_WIDTH}
          height={WORLD_HEIGHT}
          viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`}
          className="block"
          aria-hidden
        >
          <defs>
            <pattern id={linePatternId} width={CELL_WIDTH} height={CELL_HEIGHT} patternUnits="userSpaceOnUse">
              <path d={`M${CELL_WIDTH} 0H0V${CELL_HEIGHT}`} fill="none" stroke="rgb(51 65 85)" strokeWidth="1" />
            </pattern>

            <pattern
              id={plusPatternId}
              width={CELL_WIDTH * 2}
              height={CELL_HEIGHT * 2}
              patternUnits="userSpaceOnUse"
            >
              <path d="M0 10H8M4 6V14" fill="none" stroke="rgb(51 65 85)" strokeWidth="1.5" strokeLinecap="round" />
            </pattern>
          </defs>

          <rect width={WORLD_WIDTH} height={WORLD_HEIGHT} fill={`url(#${linePatternId})`} />
          <rect width={WORLD_WIDTH} height={WORLD_HEIGHT} fill={`url(#${plusPatternId})`} />
        </svg>

        <div
          ref={highlightsRef}
          className="pointer-events-none absolute left-0 top-0"
          style={{ width: `${WORLD_WIDTH}px`, height: `${WORLD_HEIGHT}px` }}
          aria-hidden
        />
      </div>
    </div>
  );
};

export const Boxes = memo(BoxesCore);
