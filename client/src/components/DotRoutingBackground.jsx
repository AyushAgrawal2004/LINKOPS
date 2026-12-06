import { useEffect, useRef, useState } from 'react';

const GRID_SPACING = 28;
const MAGNET_RADIUS = 175;
const TETHER_RADIUS = 210;
const MAX_PULSES = 34;

function createNodes(width, height) {
  const area = width * height;
  const count = Math.max(18, Math.min(34, Math.round(area / 48000)));
  const nodes = [];

  for (let i = 0; i < count; i++) {
    const x = (0.05 + Math.random() * 0.9) * width;
    const y = (0.05 + Math.random() * 0.9) * height;
    nodes.push({
      x,
      y,
      baseX: x,
      baseY: y,
      phaseX: Math.random() * Math.PI * 2,
      phaseY: Math.random() * Math.PI * 2,
      speed: 0.45 + Math.random() * 0.55,
      isAccent: i % 5 === 0,
      ping: 0,
    });
  }

  // Build nearest-neighbor routing edges
  const edges = [];
  const edgeSet = new Set();

  for (let i = 0; i < nodes.length; i++) {
    const distances = [];
    for (let j = 0; j < nodes.length; j++) {
      if (i === j) continue;
      const dx = nodes[i].baseX - nodes[j].baseX;
      const dy = nodes[i].baseY - nodes[j].baseY;
      distances.push({ j, dist: Math.hypot(dx, dy) });
    }
    distances.sort((a, b) => a.dist - b.dist);

    const neighbors = distances.slice(0, 3);
    for (const neighbor of neighbors) {
      if (neighbor.dist > Math.max(width, height) * 0.34) continue;
      const a = Math.min(i, neighbor.j);
      const b = Math.max(i, neighbor.j);
      const key = `${a}-${b}`;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        edges.push({ a, b });
      }
    }
  }

  return { nodes, edges };
}

export const DotRoutingBackground = () => {
  const canvasRef = useRef(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setFallbackActive(true);
      return undefined;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let graph = createNodes(width, height);
    const pulses = [];
    const ripples = [];

    const pointer = {
      x: width * 0.5,
      y: height * 0.5,
      smoothX: width * 0.5,
      smoothY: height * 0.5,
      intensity: 0,
      targetIntensity: 0,
      lastPulseTime: 0,
    };

    let lastAmbientRipple = 0;

    const spawnPulse = (edgeIndex, isRed = false) => {
      if (graph.edges.length === 0 || pulses.length >= MAX_PULSES) return;
      const idx =
        edgeIndex !== undefined
          ? edgeIndex
          : Math.floor(Math.random() * graph.edges.length);
      const reverse = Math.random() > 0.5;
      pulses.push({
        edgeIndex: idx,
        progress: 0,
        speed: 0.45 + Math.random() * 0.5,
        reverse,
        isRed,
      });
    };

    // Seed initial lively signal packets
    for (let i = 0; i < 12; i++) {
      spawnPulse(undefined, i % 4 === 0);
    }

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      graph = createNodes(width, height);
    };

    const drawFrame = (timeSec, dt) => {
      // Base Obsidian Ground (#08090D)
      ctx.fillStyle = '#08090D';
      ctx.fillRect(0, 0, width, height);

      // Soft drifting slate-silver light pools so Liquid Glass panels refract real luminance
      const orbs = [
        {
          x: width * (0.28 + Math.sin(timeSec * 0.18) * 0.14),
          y: height * (0.32 + Math.cos(timeSec * 0.14) * 0.12),
          r: Math.max(width, height) * 0.34,
          color: 'rgba(130, 142, 168, 0.16)',
        },
        {
          x: width * (0.72 + Math.cos(timeSec * 0.15) * 0.14),
          y: height * (0.64 + Math.sin(timeSec * 0.19) * 0.14),
          r: Math.max(width, height) * 0.36,
          color: 'rgba(104, 114, 138, 0.14)',
        },
        {
          x: width * (0.52 + Math.sin(timeSec * 0.22 + 1.5) * 0.18),
          y: height * (0.20 + Math.cos(timeSec * 0.16 + 0.8) * 0.10),
          r: Math.max(width, height) * 0.26,
          color: 'rgba(180, 190, 212, 0.10)',
        },
      ];

      for (const orb of orbs) {
        const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
        grad.addColorStop(0, orb.color);
        grad.addColorStop(1, 'rgba(8, 9, 13, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      // Soft luminous glow under the cursor so glass cards refract cursor movement
      if (pointer.intensity > 0.01) {
        const pGrad = ctx.createRadialGradient(
          pointer.smoothX,
          pointer.smoothY,
          0,
          pointer.smoothX,
          pointer.smoothY,
          240
        );
        pGrad.addColorStop(
          0,
          `rgba(219, 224, 235, ${(0.18 * pointer.intensity).toFixed(3)})`
        );
        pGrad.addColorStop(
          0.5,
          `rgba(140, 150, 174, ${(0.07 * pointer.intensity).toFixed(3)})`
        );
        pGrad.addColorStop(1, 'rgba(8, 9, 13, 0)');
        ctx.fillStyle = pGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // Smooth pointer tracking
      pointer.smoothX += (pointer.x - pointer.smoothX) * Math.min(dt * 12, 1);
      pointer.smoothY += (pointer.y - pointer.smoothY) * Math.min(dt * 12, 1);
      pointer.intensity +=
        (pointer.targetIntensity - pointer.intensity) * Math.min(dt * 5.0, 1);
      pointer.targetIntensity = Math.max(0, pointer.targetIntensity - dt * 0.28);

      // Periodic ambient radar ping from a random router node
      if (dt > 0 && timeSec - lastAmbientRipple > 2.4 && graph.nodes.length > 0) {
        lastAmbientRipple = timeSec;
        const node =
          graph.nodes[Math.floor(Math.random() * graph.nodes.length)];
        ripples.push({
          x: node.x,
          y: node.y,
          radius: 0,
          alpha: 0.45,
          speed: 210,
          isRed: node.isAccent,
        });
        node.ping = 1.0;
      }

      // Update floating router nodes smoothly
      for (const node of graph.nodes) {
        node.x = node.baseX + Math.sin(timeSec * node.speed + node.phaseX) * 16;
        node.y = node.baseY + Math.cos(timeSec * node.speed + node.phaseY) * 16;
        node.ping = Math.max(0, node.ping - dt * 1.4);
      }

      // 1. Lively Magnetic Micro Dot-Matrix
      const cols = Math.ceil(width / GRID_SPACING) + 1;
      const rows = Math.ceil(height / GRID_SPACING) + 1;
      const offsetX = ((width % GRID_SPACING) || GRID_SPACING) * 0.5;
      const offsetY = ((height % GRID_SPACING) || GRID_SPACING) * 0.5;

      for (let r = 0; r < rows; r++) {
        const baseY = offsetY + r * GRID_SPACING;
        for (let c = 0; c < cols; c++) {
          const baseX = offsetX + c * GRID_SPACING;

          // Lively traveling wave across the lattice
          const waveA = Math.sin(baseX * 0.011 + timeSec * 1.35);
          const waveB = Math.cos(baseY * 0.011 - timeSec * 1.05);
          const wave = (waveA * waveB * 0.5 + 0.5);

          let alpha = 0.15 + wave * 0.14;
          let radius = 1.1 + wave * 0.35;
          let drawX = baseX;
          let drawY = baseY;

          // Magnetic cursor displacement + hover illumination
          if (pointer.intensity > 0.01) {
            const dx = baseX - pointer.smoothX;
            const dy = baseY - pointer.smoothY;
            const dist = Math.hypot(dx, dy);

            if (dist < MAGNET_RADIUS && dist > 0.001) {
              const norm = 1 - dist / MAGNET_RADIUS;
              const ease = norm * norm * pointer.intensity;
              const push = ease * 14.0;
              drawX += (dx / dist) * push;
              drawY += (dy / dist) * push;
              alpha += ease * 0.48;
              radius += ease * 1.15;
            }
          }

          // Shockwave ripples
          for (const ripple of ripples) {
            const dx = baseX - ripple.x;
            const dy = baseY - ripple.y;
            const dist = Math.hypot(dx, dy);
            const band = Math.abs(dist - ripple.radius);
            if (band < 48) {
              const strength = (1 - band / 48) * ripple.alpha;
              if (dist > 0.001) {
                drawX += (dx / dist) * strength * 7.5;
                drawY += (dy / dist) * strength * 7.5;
              }
              alpha += strength * 0.42;
              radius += strength * 1.0;
            }
          }

          ctx.fillStyle = `rgba(219, 224, 235, ${Math.min(alpha, 0.82).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(drawX, drawY, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. Routing Hairline Edges
      ctx.lineWidth = 1;
      for (const edge of graph.edges) {
        const na = graph.nodes[edge.a];
        const nb = graph.nodes[edge.b];

        let edgeAlpha = 0.105;
        if (pointer.intensity > 0.01) {
          const midX = (na.x + nb.x) * 0.5;
          const midY = (na.y + nb.y) * 0.5;
          const distMid = Math.hypot(midX - pointer.smoothX, midY - pointer.smoothY);
          if (distMid < TETHER_RADIUS * 1.35) {
            edgeAlpha +=
              (1 - distMid / (TETHER_RADIUS * 1.35)) * 0.22 * pointer.intensity;
          }
        }

        ctx.strokeStyle = `rgba(219, 224, 235, ${edgeAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(na.x, na.y);
        ctx.lineTo(nb.x, nb.y);
        ctx.stroke();
      }

      // 3. Cursor Tether Lines to Nearby Routing Nodes
      if (pointer.intensity > 0.02) {
        for (const node of graph.nodes) {
          const dist = Math.hypot(
            node.x - pointer.smoothX,
            node.y - pointer.smoothY
          );
          if (dist < TETHER_RADIUS) {
            const strength = (1 - dist / TETHER_RADIUS) * pointer.intensity;
            ctx.strokeStyle = `rgba(219, 224, 235, ${(strength * 0.34).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(pointer.smoothX, pointer.smoothY);
            ctx.lineTo(node.x, node.y);
            ctx.stroke();
          }
        }
      }

      // 4. Router Nodes + Arrival Ping Halos
      for (const node of graph.nodes) {
        const dist = Math.hypot(
          node.x - pointer.smoothX,
          node.y - pointer.smoothY
        );
        const nearBoost =
          pointer.intensity > 0.01 && dist < TETHER_RADIUS
            ? (1 - dist / TETHER_RADIUS) * pointer.intensity
            : 0;

        if (node.ping > 0.02) {
          ctx.strokeStyle = node.isAccent
            ? `rgba(215, 25, 33, ${(node.ping * 0.55).toFixed(3)})`
            : `rgba(219, 224, 235, ${(node.ping * 0.45).toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(node.x, node.y, 3 + (1 - node.ping) * 14, 0, Math.PI * 2);
          ctx.stroke();
          ctx.lineWidth = 1;
        }

        ctx.fillStyle = node.isAccent
          ? `rgba(215, 25, 33, ${(0.5 + nearBoost * 0.48).toFixed(3)})`
          : `rgba(219, 224, 235, ${(0.34 + nearBoost * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 2.2 + nearBoost * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Lively Routing Signal Pulses
      for (let i = pulses.length - 1; i >= 0; i--) {
        const pulse = pulses[i];
        const edge = graph.edges[pulse.edgeIndex];
        if (!edge) {
          pulses.splice(i, 1);
          continue;
        }

        pulse.progress += dt * pulse.speed;
        if (pulse.progress >= 1) {
          const destNode = graph.nodes[pulse.reverse ? edge.a : edge.b];
          if (destNode) destNode.ping = 0.85;
          pulses.splice(i, 1);
          continue;
        }

        const t = pulse.reverse ? 1 - pulse.progress : pulse.progress;
        const na = graph.nodes[edge.a];
        const nb = graph.nodes[edge.b];
        const px = na.x + (nb.x - na.x) * t;
        const py = na.y + (nb.y - na.y) * t;

        const tailT = Math.max(
          0,
          Math.min(1, pulse.reverse ? t + 0.14 : t - 0.14)
        );
        const tx = na.x + (nb.x - na.x) * tailT;
        const ty = na.y + (nb.y - na.y) * tailT;

        ctx.strokeStyle = pulse.isRed
          ? 'rgba(215, 25, 33, 0.72)'
          : 'rgba(219, 224, 235, 0.56)';
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(px, py);
        ctx.stroke();

        ctx.fillStyle = pulse.isRed
          ? 'rgba(215, 25, 33, 0.98)'
          : 'rgba(255, 255, 255, 0.95)';
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Soft packet bloom for Liquid Glass refraction
        const bloom = ctx.createRadialGradient(px, py, 0, px, py, 22);
        bloom.addColorStop(
          0,
          pulse.isRed ? 'rgba(215, 25, 33, 0.28)' : 'rgba(219, 224, 235, 0.22)'
        );
        bloom.addColorStop(1, 'rgba(8, 9, 13, 0)');
        ctx.fillStyle = bloom;
        ctx.beginPath();
        ctx.arc(px, py, 22, 0, Math.PI * 2);
        ctx.fill();
      }

      // Keep signal packet stream lively
      if (pulses.length < 14 && Math.random() < dt * 5.0) {
        spawnPulse(undefined, Math.random() < 0.22);
      }

      // Advance shockwave ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const ripple = ripples[i];
        ripple.radius += dt * (ripple.speed || 380);
        ripple.alpha -= dt * 0.95;
        if (ripple.alpha <= 0) {
          ripples.splice(i, 1);
        }
      }
    };

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = null;
    const startTime = performance.now();
    let lastTime = startTime;

    const loop = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      drawFrame((now - startTime) / 1000, dt);
      rafId = window.requestAnimationFrame(loop);
    };

    const handlePointerMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.targetIntensity = 1;

      const now = performance.now();
      if (now - pointer.lastPulseTime > 150 && graph.edges.length > 0) {
        pointer.lastPulseTime = now;
        let closestIdx = 0;
        let minDist = Infinity;
        for (let i = 0; i < graph.edges.length; i++) {
          const edge = graph.edges[i];
          const midX = (graph.nodes[edge.a].x + graph.nodes[edge.b].x) * 0.5;
          const midY = (graph.nodes[edge.a].y + graph.nodes[edge.b].y) * 0.5;
          const d = Math.hypot(midX - e.clientX, midY - e.clientY);
          if (d < minDist) {
            minDist = d;
            closestIdx = i;
          }
        }
        if (minDist < TETHER_RADIUS * 1.6) {
          spawnPulse(closestIdx, Math.random() < 0.3);
        }
      }
    };

    const handlePointerDown = (e) => {
      if (motionQuery.matches) return;
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 0,
        alpha: 1.0,
        speed: 420,
      });
    };

    const handlePointerLeave = () => {
      pointer.targetIntensity = 0;
    };

    const handleResize = () => {
      resize();
      if (motionQuery.matches) {
        drawFrame(0, 0);
      }
    };

    const handleMotionChange = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (motionQuery.matches) {
        pointer.intensity = 0;
        drawFrame(0, 0);
      } else {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(loop);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);
    window.addEventListener('resize', handleResize);
    motionQuery.addEventListener('change', handleMotionChange);

    resize();
    if (motionQuery.matches) {
      drawFrame(0, 0);
    } else {
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-0 bg-[#08090D] nothing-dot-grid transition-opacity ${
          fallbackActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />
      {!fallbackActive && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="fixed inset-0 z-0 w-full h-full pointer-events-none"
        />
      )}
    </>
  );
};
