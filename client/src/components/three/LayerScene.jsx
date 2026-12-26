import { useEffect, useRef } from "react";
import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  DirectionalLight,
  EdgesGeometry,
  Group,
  HemisphereLight,
  Line,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshLambertMaterial,
  OrthographicCamera,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from "three";

import { LAYERS } from "./layers";

const PALETTES = {
  light: { slab: 0xffffff, part: 0xd9d6cb, dim: 0xb9b6aa, edge: 0x11141a, edgeOpacity: 0.32, accent: 0x0b5d75, signal: 0xb05a1f },
  dark: { slab: 0x222a35, part: 0x3a4656, dim: 0x58667a, edge: 0xc9d4e2, edgeOpacity: 0.28, accent: 0x62bed6, signal: 0xe29860 },
};

const WIDTH = 4.2;
const DEPTH = 3;
const THICKNESS = 0.12;
const CLOSED_GAP = 0.66;
const OPEN_GAP = 1.02;

// Small details that make each slab recognisable. Each entry is [shape, colour role, x, z, sx, sy, sz].
const DETAILS = {
  interface: [
    ["box", "accent", 0, -1.15, 3.6, 0.08, 0.34],
    ["box", "part", -1.45, 0.25, 0.7, 0.08, 1.95],
    ["box", "part", -0.35, -0.2, 1.05, 0.08, 1.05],
    ["box", "part", 0.95, -0.2, 1.3, 0.08, 1.05],
    ["box", "signal", -0.55, 0.95, 0.65, 0.1, 0.4],
    ["box", "part", 0.9, 0.95, 1.4, 0.08, 0.4],
  ],
  application: [
    ["box", "part", -1.3, -0.65, 0.95, 0.3, 0.85],
    ["box", "accent", 0, -0.65, 0.95, 0.42, 0.85],
    ["box", "part", 1.3, -0.65, 0.95, 0.24, 0.85],
    ["box", "part", -0.65, 0.65, 1.55, 0.22, 0.85],
    ["box", "part", 1, 0.65, 1.1, 0.34, 0.85],
  ],
  api: [
    ["box", "dim", 0, -0.7, 3.5, 0.08, 0.1],
    ["box", "dim", 0, 0, 3.5, 0.08, 0.1],
    ["box", "dim", 0, 0.7, 3.5, 0.08, 0.1],
    ["cylinder", "accent", -1.2, -0.7, 0.5, 0.22, 0.5],
    ["cylinder", "part", 0.2, 0, 0.5, 0.22, 0.5],
    ["cylinder", "signal", 1.3, 0.7, 0.5, 0.22, 0.5],
    ["cylinder", "part", -0.5, 0.7, 0.36, 0.16, 0.36],
  ],
  data: [
    ["cylinder", "part", -1.15, 0, 1.05, 0.18, 1.05],
    ["cylinder", "dim", -1.15, 0, 1.05, 0.18, 1.05, 0.22],
    ["cylinder", "accent", -1.15, 0, 1.05, 0.18, 1.05, 0.44],
    ["cylinder", "part", 0.2, 0, 0.9, 0.18, 0.9],
    ["cylinder", "dim", 0.2, 0, 0.9, 0.18, 0.9, 0.22],
    ["box", "part", 1.45, 0, 0.7, 0.12, 2.1],
  ],
  infrastructure: [
    ["box", "dim", -1.25, 0, 0.8, 0.46, 2.2],
    ["box", "part", -0.2, 0, 0.8, 0.46, 2.2],
    ["box", "dim", 0.85, 0, 0.8, 0.46, 2.2],
    ["box", "accent", -1.25, 1.11, 0.55, 0.07, 0.04, 0.26],
    ["box", "accent", -0.2, 1.11, 0.55, 0.07, 0.04, 0.26],
    ["box", "signal", 0.85, 1.11, 0.55, 0.07, 0.04, 0.26],
    ["box", "part", 1.7, 0, 0.35, 0.2, 1.2],
  ],
};

const CONNECTORS = [
  [-1.9, 1.3],
  [1.9, 1.3],
  [1.9, -1.3],
];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const approach = (current, target, delta, rate = 8) => current + (target - current) * (1 - Math.exp(-rate * delta));

function buildScene() {
  const scene = new Scene();
  const root = new Group();
  scene.add(root);

  const geometries = [];
  const track = (geometry) => {
    geometries.push(geometry);
    return geometry;
  };
  const unitBox = track(new BoxGeometry(1, 1, 1));
  const unitCylinder = track(new CylinderGeometry(0.5, 0.5, 1, 40));
  const boxEdges = track(new EdgesGeometry(unitBox));
  const cylinderEdges = track(new EdgesGeometry(unitCylinder, 30));

  const materials = {
    slab: new MeshLambertMaterial(),
    slabActive: new MeshLambertMaterial(),
    part: new MeshLambertMaterial(),
    dim: new MeshLambertMaterial(),
    accent: new MeshLambertMaterial(),
    signal: new MeshLambertMaterial(),
    edge: new LineBasicMaterial({ transparent: true }),
    edgeActive: new LineBasicMaterial(),
    wire: new LineBasicMaterial({ transparent: true }),
  };

  const solid = (geometry, edges, material, scale) => {
    const mesh = new Mesh(geometry, material);
    mesh.scale.set(...scale);
    const outline = new LineSegments(edges, materials.edge);
    mesh.add(outline);
    return mesh;
  };

  const layers = LAYERS.map((layer) => {
    const group = new Group();
    const slab = solid(unitBox, boxEdges, materials.slab, [WIDTH, THICKNESS, DEPTH]);
    group.add(slab);

    for (const [shape, role, x, z, sx, sy, sz, lift = 0] of DETAILS[layer.id]) {
      const isCylinder = shape === "cylinder";
      const mesh = solid(isCylinder ? unitCylinder : unitBox, isCylinder ? cylinderEdges : boxEdges, materials[role], [sx, sy, sz]);
      mesh.position.set(x, THICKNESS / 2 + sy / 2 + lift, z);
      group.add(mesh);
    }

    root.add(group);
    return { group, slab, lift: 0, drop: 0 };
  });

  const wires = CONNECTORS.map(([x, z]) => {
    const geometry = track(new BufferGeometry().setFromPoints([new Vector3(x, 0, z), new Vector3(x, 1, z)]));
    const line = new Line(geometry, materials.wire);
    const packet = new Mesh(unitBox, materials.accent);
    packet.scale.setScalar(0.13);
    root.add(line, packet);
    return { line, packet, x, z };
  });

  const sun = new DirectionalLight(0xffffff, 1.5);
  sun.position.set(3, 8, 5);
  scene.add(new HemisphereLight(0xffffff, 0x8a8f99, 2.1), sun);

  const dispose = () => {
    geometries.forEach((geometry) => geometry.dispose());
    Object.values(materials).forEach((material) => material.dispose());
  };

  return { scene, root, layers, wires, materials, dispose };
}

function applyPalette(materials, theme) {
  const palette = PALETTES[theme] || PALETTES.light;
  materials.slab.color.setHex(palette.slab);
  materials.slabActive.color.setHex(palette.accent);
  materials.part.color.setHex(palette.part);
  materials.dim.color.setHex(palette.dim);
  materials.accent.color.setHex(palette.accent);
  materials.signal.color.setHex(palette.signal);
  materials.edge.color.setHex(palette.edge);
  materials.edge.opacity = palette.edgeOpacity;
  materials.edgeActive.color.setHex(palette.accent);
  materials.wire.color.setHex(palette.edge);
  materials.wire.opacity = palette.edgeOpacity;
}

export default function LayerScene({ activeIndex, theme, onUnavailable }) {
  const hostRef = useRef(null);
  const stateRef = useRef({ activeIndex, theme, redraw: () => {} });

  useEffect(() => {
    stateRef.current.activeIndex = activeIndex;
    stateRef.current.theme = theme;
    stateRef.current.redraw();
  }, [activeIndex, theme]);

  useEffect(() => {
    const host = hostRef.current;
    const state = stateRef.current;
    let renderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      onUnavailable();
      return undefined;
    }

    renderer.outputColorSpace = SRGBColorSpace;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.appendChild(renderer.domElement);

    const { scene, root, layers, wires, materials, dispose } = buildScene();
    const camera = new OrthographicCamera(-4, 4, 4, -4, 0.1, 60);
    camera.position.set(8, 6.2, 9);
    camera.lookAt(0, 0, 0);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0 };
    let elapsed = reduceMotion ? 10 : 0;
    let previousTime = 0;
    let spread = 0;
    let frame = 0;
    let inView = true;

    const draw = (delta) => {
      const { activeIndex: active, theme: currentTheme } = state;
      applyPalette(materials, currentTheme);
      elapsed += delta;
      // Reduced motion renders the settled state in one frame.
      const step = reduceMotion ? 10 : delta;

      spread = approach(spread, clamp(window.scrollY / 520, 0, 1), step, 6);
      const gap = CLOSED_GAP + (OPEN_GAP - CLOSED_GAP) * spread;
      const middle = (LAYERS.length - 1) / 2;

      layers.forEach((layer, index) => {
        const isActive = index === active;
        const entrance = clamp((elapsed - (LAYERS.length - 1 - index) * 0.12) / 0.8, 0, 1);
        const eased = 1 - (1 - entrance) ** 3;
        layer.lift = approach(layer.lift, isActive ? 1 : 0, step);
        layer.group.position.set(layer.lift * 0.32, (middle - index) * gap + (1 - eased) * 2.6, layer.lift * 0.32);
        layer.group.visible = entrance > 0;
        layer.slab.material = isActive ? materials.slabActive : materials.slab;
        layer.slab.children[0].material = isActive ? materials.edgeActive : materials.edge;
      });

      const top = middle * gap;
      wires.forEach((wire, index) => {
        wire.line.position.y = -top;
        wire.line.scale.y = top * 2;
        wire.packet.position.set(wire.x, -top + ((elapsed * 0.28 + index / 3) % 1) * top * 2, wire.z);
      });

      const sway = reduceMotion ? 0 : Math.sin(elapsed * 0.45) * 0.05;
      root.rotation.y = approach(root.rotation.y, pointer.x * 0.35 + sway, step, 4);
      root.rotation.x = approach(root.rotation.x, pointer.y * 0.1, step, 4);
      renderer.render(scene, camera);
    };

    const loop = (time) => {
      const delta = previousTime ? Math.min(0.05, (time - previousTime) / 1000) : 0.016;
      previousTime = time;
      draw(delta);
      frame = requestAnimationFrame(loop);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
    };

    const sync = () => {
      const shouldRun = inView && !document.hidden && !reduceMotion;
      if (shouldRun && !frame) {
        frame = requestAnimationFrame(loop);
      } else if (!shouldRun) {
        stop();
      }
    };

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = host;
      if (!width || !height) {
        return;
      }
      renderer.setSize(width, height, false);
      // Keep the whole stack in frame whatever the container shape.
      const aspect = width / height;
      const half = Math.max(3.35, 3.5 / aspect);
      camera.left = -half * aspect;
      camera.right = half * aspect;
      camera.top = half;
      camera.bottom = -half;
      camera.updateProjectionMatrix();
      draw(0);
    };

    const onPointerMove = (event) => {
      if (event.pointerType === "mouse") {
        pointer.x = event.clientX / window.innerWidth - 0.5;
        pointer.y = event.clientY / window.innerHeight - 0.5;
      }
    };

    state.redraw = () => !frame && draw(0);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    const viewObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    viewObserver.observe(host);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    resize();
    sync();

    return () => {
      stop();
      state.redraw = () => {};
      resizeObserver.disconnect();
      viewObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", onPointerMove);
      dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [onUnavailable]);

  return <div ref={hostRef} className="h-full w-full [&>canvas]:!h-full [&>canvas]:!w-full" />;
}
