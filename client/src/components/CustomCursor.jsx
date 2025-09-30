// import React, { useEffect, useState } from "react";

// const CustomCursor = () => {
//   const [pos, setPos] = useState({ x: 0, y: 0 });

//   useEffect(() => {
//     const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
//     const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
//     if (prefersReduced || isTouch) {
//       return; // disable custom cursor for perf/accessibility on touch/reduced-motion
//     }
//     const move = (e) => {
//       setPos({ x: e.clientX, y: e.clientY });
//       const width = window.innerWidth || 1;
//       const height = window.innerHeight || 1;
//       const nx = (e.clientX / width) * 2 - 1;
//       const ny = (e.clientY / height) * -2 + 1;
//       const evt = new CustomEvent("sellestials:cursor", {
//         detail: { x: e.clientX, y: e.clientY, nx, ny }
//       });
//       window.dispatchEvent(evt);
//     };
//     window.addEventListener("mousemove", move);
//     return () => window.removeEventListener("mousemove", move);
//   }, []);

//   const prefersReduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
//   const isTouch = typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);
//   if (prefersReduced || isTouch) return null;

//   return (
//     <div
//       className="fixed w-3 h-3 rounded-full bg-cyan-400 
//                  pointer-events-none mix-blend-screen opacity-90
//                  shadow-[0_0_16px_5px_rgba(0,255,255,0.45)]
//                  transition-transform duration-50 ease-out"
//       style={{
//         left: pos.x,
//         top: pos.y,
//         transform: "translate(-50%, -50%)",
//       }}
//     />
//   );
// };

// export default CustomCursor;




// src/components/CustomCursor.jsx
import { useEffect, useRef, useCallback, useMemo } from 'react';
import { gsap } from 'gsap';

const CustomCursor = ({ targetSelector = '.cursor-target', spinDuration = 2, hideDefaultCursor = true }) => {
  const cursorRef = useRef(null);
  const cornersRef = useRef(null);
  const spinTl = useRef(null);
  const dotRef = useRef(null);

  const constants = useMemo(() => ({
    borderWidth: 3,
    cornerSize: 12,
    parallaxStrength: 0.00005
  }), []);

  const moveCursor = useCallback((x, y) => {
    if (!cursorRef.current) return;
    gsap.to(cursorRef.current, { x, y, duration: 0.1, ease: 'power3.out' });
  }, []);

  useEffect(() => {
    if (!cursorRef.current) return;

    const originalCursor = document.body.style.cursor;
    if (hideDefaultCursor) document.body.style.cursor = 'none';

    const cursor = cursorRef.current;
    cornersRef.current = cursor.querySelectorAll('.target-cursor-corner');

    let activeTarget = null;
    let currentTargetMove = null;
    let currentLeaveHandler = null;
    let isAnimatingToTarget = false;
    let resumeTimeout = null;

    gsap.set(cursor, {
      xPercent: -50,
      yPercent: -50,
      x: window.innerWidth / 2,
      y: window.innerHeight / 2
    });

    // Spin animation
    const createSpinTimeline = () => {
      if (spinTl.current) spinTl.current.kill();
      spinTl.current = gsap.timeline({ repeat: -1 }).to(cursor, { rotation: '+=360', duration: spinDuration, ease: 'none' });
    };
    createSpinTimeline();

    const moveHandler = e => moveCursor(e.clientX, e.clientY);
    window.addEventListener('mousemove', moveHandler);

    const scrollHandler = () => {
      if (!activeTarget || !cursorRef.current) return;
      const mouseX = gsap.getProperty(cursorRef.current, 'x');
      const mouseY = gsap.getProperty(cursorRef.current, 'y');
      const elementUnderMouse = document.elementFromPoint(mouseX, mouseY);
      const isStillOverTarget = elementUnderMouse && (elementUnderMouse === activeTarget || elementUnderMouse.closest(targetSelector) === activeTarget);
      if (!isStillOverTarget && currentLeaveHandler) currentLeaveHandler();
    };
    window.addEventListener('scroll', scrollHandler, { passive: true });

    // Mouse click animations
    const mouseDownHandler = () => {
      if (!dotRef.current) return;
      gsap.to(dotRef.current, { scale: 0.7, duration: 0.3 });
      gsap.to(cursorRef.current, { scale: 0.9, duration: 0.2 });
    };
    const mouseUpHandler = () => {
      if (!dotRef.current) return;
      gsap.to(dotRef.current, { scale: 1, duration: 0.3 });
      gsap.to(cursorRef.current, { scale: 1, duration: 0.2 });
    };
    window.addEventListener('mousedown', mouseDownHandler);
    window.addEventListener('mouseup', mouseUpHandler);

    // Hover targets
    const enterHandler = e => {
      const target = e.target.closest(targetSelector);
      if (!target || activeTarget === target || !cursorRef.current || !cornersRef.current) return;

      if (activeTarget) {
        if (currentTargetMove) activeTarget.removeEventListener('mousemove', currentTargetMove);
        if (currentLeaveHandler) activeTarget.removeEventListener('mouseleave', currentLeaveHandler);
      }

      activeTarget = target;
      const corners = Array.from(cornersRef.current);
      corners.forEach(corner => gsap.killTweensOf(corner));
      gsap.killTweensOf(cursorRef.current, 'rotation');
      spinTl.current?.pause();
      gsap.set(cursorRef.current, { rotation: 0 });

      const updateCorners = (mouseX, mouseY) => {
        const rect = target.getBoundingClientRect();
        const cursorRect = cursorRef.current.getBoundingClientRect();
        const cursorCenterX = cursorRect.left + cursorRect.width / 2;
        const cursorCenterY = cursorRect.top + cursorRect.height / 2;

        const [tlc, trc, brc, blc] = cornersRef.current;
        const { borderWidth, cornerSize, parallaxStrength } = constants;

        let tlOffset = { x: rect.left - cursorCenterX - borderWidth, y: rect.top - cursorCenterY - borderWidth };
        let trOffset = { x: rect.right - cursorCenterX + borderWidth - cornerSize, y: rect.top - cursorCenterY - borderWidth };
        let brOffset = { x: rect.right - cursorCenterX + borderWidth - cornerSize, y: rect.bottom - cursorCenterY + borderWidth - cornerSize };
        let blOffset = { x: rect.left - cursorCenterX - borderWidth, y: rect.bottom - cursorCenterY + borderWidth - cornerSize };

        if (mouseX !== undefined && mouseY !== undefined) {
          const targetCenterX = rect.left + rect.width / 2;
          const targetCenterY = rect.top + rect.height / 2;
          const mouseOffsetX = (mouseX - targetCenterX) * parallaxStrength;
          const mouseOffsetY = (mouseY - targetCenterY) * parallaxStrength;
          tlOffset.x += mouseOffsetX; tlOffset.y += mouseOffsetY;
          trOffset.x += mouseOffsetX; trOffset.y += mouseOffsetY;
          brOffset.x += mouseOffsetX; brOffset.y += mouseOffsetY;
          blOffset.x += mouseOffsetX; blOffset.y += mouseOffsetY;
        }

        const tl = gsap.timeline();
        [[tlc, tlOffset], [trc, trOffset], [brc, brOffset], [blc, blOffset]].forEach(([corner, offset]) => {
          tl.to(corner, { x: offset.x, y: offset.y, duration: 0.2, ease: 'power2.out' }, 0);
        });
      };

      updateCorners();

      let moveThrottle = null;
      const targetMove = ev => {
        if (moveThrottle) return;
        moveThrottle = requestAnimationFrame(() => { updateCorners(ev.clientX, ev.clientY); moveThrottle = null; });
      };

      const leaveHandler = () => {
        activeTarget = null;
        if (cornersRef.current) {
          const corners = Array.from(cornersRef.current);
          const { cornerSize } = constants;
          const positions = [
            { x: -cornerSize * 1.5, y: -cornerSize * 1.5 },
            { x: cornerSize * 0.5, y: -cornerSize * 1.5 },
            { x: cornerSize * 0.5, y: 0.5 * cornerSize },
            { x: -cornerSize * 1.5, y: 0.5 * cornerSize }
          ];
          const tl = gsap.timeline();
          corners.forEach((corner, i) => tl.to(corner, { x: positions[i].x, y: positions[i].y, duration: 0.3, ease: 'power3.out' }, 0));
        }
        resumeTimeout = setTimeout(() => { spinTl.current?.restart(); resumeTimeout = null; }, 50);
        target.removeEventListener('mousemove', targetMove);
        target.removeEventListener('mouseleave', leaveHandler);
      };

      currentTargetMove = targetMove;
      currentLeaveHandler = leaveHandler;
      target.addEventListener('mousemove', targetMove);
      target.addEventListener('mouseleave', leaveHandler);
    };

    window.addEventListener('mouseover', enterHandler, { passive: true });

    return () => {
      window.removeEventListener('mousemove', moveHandler);
      window.removeEventListener('mouseover', enterHandler);
      window.removeEventListener('scroll', scrollHandler);
      window.removeEventListener('mousedown', mouseDownHandler);
      window.removeEventListener('mouseup', mouseUpHandler);
      spinTl.current?.kill();
      document.body.style.cursor = originalCursor;
    };
  }, [targetSelector, spinDuration, moveCursor, constants, hideDefaultCursor]);

  return (
    <div ref={cursorRef} className="fixed top-0 left-0 w-0 h-0 pointer-events-none z-[9999] mix-blend-difference transform -translate-x-1/2 -translate-y-1/2">
      <div ref={dotRef} className="absolute left-1/2 top-1/2 w-1 h-1 bg-white rounded-full transform -translate-x-1/2 -translate-y-1/2" />
      <div className="target-cursor-corner absolute left-1/2 top-1/2 w-3 h-3 border-[3px] border-white transform -translate-x-[150%] -translate-y-[150%] border-r-0 border-b-0" />
      <div className="target-cursor-corner absolute left-1/2 top-1/2 w-3 h-3 border-[3px] border-white transform translate-x-1/2 -translate-y-[150%] border-l-0 border-b-0" />
      <div className="target-cursor-corner absolute left-1/2 top-1/2 w-3 h-3 border-[3px] border-white transform translate-x-1/2 translate-y-1/2 border-l-0 border-t-0" />
      <div className="target-cursor-corner absolute left-1/2 top-1/2 w-3 h-3 border-[3px] border-white transform -translate-x-[150%] translate-y-1/2 border-r-0 border-t-0" />
    </div>
  );
};

export default CustomCursor;
