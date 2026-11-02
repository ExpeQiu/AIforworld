"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  networkNodes, networkEdges, networkGroups,
  type NetworkPosition, type NetworkNode,
} from "@/lib/agent-network";
import styles from "./AgentNetwork.module.css";

type Hit = { id: string; x: number; y: number; z: number; radius: number };
const byId = new Map(networkNodes.map((node) => [node.id, node]));
const stageNames = { 基础: "基础能力", 规划: "接入规划", 愿景: "长期愿景" };
const anchors = networkNodes.filter((node) => node.hub);
const featured = new Set(["iphone", "desktop", "openclaw", "hermes", "wiki", "esp32", "dreamina", "autodl"]);
const TAU = Math.PI * 2;

// Server-rendered content keeps the subject visible before hydration and without JS.
function StaticNetwork() {
  return <svg className={styles.fallback} viewBox="0 0 600 480" fill="none" aria-hidden="true">
    <ellipse cx="300" cy="240" rx="236" ry="72" stroke="currentColor" opacity=".2" transform="rotate(-20 300 240)" />
    <ellipse cx="300" cy="240" rx="140" ry="205" stroke="currentColor" opacity=".12" transform="rotate(28 300 240)" />
    {anchors.filter((node) => node.id !== "ac").map((node) => {
      const x = 300 + node.position[0] * .66, y = 240 + node.position[1] * .66;
      return <g key={node.id}><path d={`M300 240 ${x} ${y}`} stroke="currentColor" opacity=".35" /><circle cx={x} cy={y} r="7" fill="#111c1b" stroke="currentColor" /><text x={x} y={y + 26} textAnchor="middle" fill="currentColor" stroke="none" fontSize="12">{node.name}</text></g>;
    })}
    <circle cx="300" cy="240" r="25" fill="currentColor" /><text x="300" y="245" fill="#172322" textAnchor="middle" fontSize="14" fontWeight="600">AC</text><text x="300" y="288" fill="currentColor" textAnchor="middle" fontSize="16">AgentCenter</text>
  </svg>;
}

export function AgentNetwork() {
  const id = useId();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const wake = useRef<() => void>(() => {});
  const view = useRef({ yaw: .14, pitch: -.08, zoom: 1 });
  const drag = useRef<{ x: number; y: number; originX: number; originY: number; moved: boolean } | null>(null);
  const hits = useRef<Hit[]>([]);
  const hovered = useRef<string | undefined>(undefined);
  const [selected, setSelected] = useState("ac");
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [ready, setReady] = useState(false);
  const state = useRef({ selected, paused, reducedMotion });
  state.current = { selected, paused, reducedMotion };
  const node = byId.get(selected)!;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update(); query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => { wake.current(); }, [selected, paused, reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current, scene = sceneRef.current;
    if (!canvas || !scene) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let width = 600, height = 520, frame = 0, lastFrame = 0, lastDraw = 0, clock = 0;
    let fit = 1, centerX = 0, centerY = 0;
    let inView = true, disposed = false, firstDraw = true;
    const background = "#111c1b", accent = "#d2f59a", text = "#dce6d8", muted = "#a4b4a8";

    const camera = (p: NetworkPosition) => {
      const { yaw: baseYaw, pitch: basePitch } = view.current;
      const yaw = baseYaw + Math.sin(clock * .00016) * .28;
      const pitch = basePitch + Math.sin(clock * .00011) * .04;
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch);
      const x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy;
      const y = p[1] * cx - z * sx, depth = p[1] * sx + z * cx;
      const perspective = 950 / (950 + depth);
      return { x: x * perspective, y: y * perspective, z: depth, perspective };
    };
    const project = (p: NetworkPosition) => {
      const point = camera(p), scale = fit * view.current.zoom;
      return { x: width / 2 + (point.x - centerX) * scale, y: height / 2 + (point.y - centerY) * scale, z: point.z, scale: point.perspective * scale };
    };
    const schedule = () => {
      if (!disposed && !frame && inView && !document.hidden) frame = requestAnimationFrame(draw);
    };
    const draw = (now: number) => {
      frame = 0;
      if (disposed || !inView || document.hidden) return;
      const current = state.current, animated = !current.paused && !current.reducedMotion;
      if (animated && now - lastDraw < 32) { schedule(); return; }
      const dt = lastFrame ? Math.min(now - lastFrame, 64) : 0;
      lastFrame = now; lastDraw = now;
      if (animated) {
        if (!drag.current) clock += dt;
      }
      ctx.clearRect(0, 0, width, height);
      // Fit the actual projected network to the available right-hand area.
      const raw = networkNodes.map((item) => camera(item.position));
      const minX = Math.min(...raw.map((point) => point.x)), maxX = Math.max(...raw.map((point) => point.x));
      const minY = Math.min(...raw.map((point) => point.y)), maxY = Math.max(...raw.map((point) => point.y));
      const horizontalPadding = width < 420 ? 24 : 40;
      fit = Math.min(Math.max(1, width - horizontalPadding * 2) / (maxX - minX), Math.max(1, height - 64) / (maxY - minY));
      centerX = (minX + maxX) / 2; centerY = (minY + maxY) / 2;
      const points = new Map(networkNodes.map((item) => [item.id, { ...project(item.position), node: item }]));


      // Orbit guides share the perspective camera; the depth remains visible during rotation.
      for (let axis = 0; axis < 3; axis++) {
        ctx.beginPath();
        for (let i = 0; i <= 96; i++) {
          const angle = i / 96 * TAU, a = 345 * Math.cos(angle), b = 345 * Math.sin(angle);
          const p: NetworkPosition = axis === 0 ? [a, 0, b] : axis === 1 ? [a, b, 0] : [0, a, b];
          const point = project(p);
          if (i) ctx.lineTo(point.x, point.y); else ctx.moveTo(point.x, point.y);
        }
        ctx.strokeStyle = accent; ctx.globalAlpha = axis === 1 ? .12 : .075;
        ctx.lineWidth = .8; ctx.setLineDash(axis === 1 ? [2, 6] : []); ctx.stroke();
      }
      ctx.setLineDash([]);

      networkEdges.forEach((edge, index) => {
        const a = points.get(edge.from)!, b = points.get(edge.to)!;
        const selectedEdge = edge.from === current.selected || edge.to === current.selected;
        ctx.globalAlpha = selectedEdge ? .62 : .20;
        ctx.strokeStyle = selectedEdge ? accent : muted;
        ctx.lineWidth = selectedEdge ? 1.2 : .7;
        ctx.setLineDash(edge.kind === "context" ? [3, 5] : edge.kind === "feedback" ? [1, 5] : []);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.setLineDash([]);
        // Motion communicates the intended relationship, with no live service calls.
        if (animated && (selectedEdge || index % 4 === 0)) {
          const t = (clock / (2800 + index % 5 * 360) + index * .173) % 1;
          ctx.globalAlpha = selectedEdge ? .95 : .65;
          ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, selectedEdge ? 1.8 : 1.3, 0, TAU); ctx.fill();
        }
      });

      hits.current = [];
      const ordered = [...points.values()].sort((a, b) => b.z - a.z);
      ordered.forEach((point) => {
        const item = point.node, isCore = item.id === "ac", isSelected = item.id === current.selected;
        const isHovered = item.id === hovered.current;
        const radius = isCore ? 21 : item.id === "you" ? 9 : item.hub ? 7 : 3.5;
        const r = radius * Math.max(.78, Math.min(1.2, point.scale * 2.2));
        ctx.globalAlpha = Math.max(.6, Math.min(1, 1 - point.z / 1000));
        if (isCore || isSelected || isHovered) {
          ctx.beginPath(); ctx.arc(point.x, point.y, r + (isCore ? 9 : 5), 0, TAU);
          ctx.fillStyle = accent; ctx.globalAlpha = .08; ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.beginPath(); ctx.arc(point.x, point.y, r, 0, TAU);
        ctx.fillStyle = isCore ? accent : background;
        ctx.strokeStyle = isCore || isSelected || isHovered ? accent : muted;
        ctx.lineWidth = isSelected ? 1.6 : .9; ctx.fill(); ctx.stroke();
        if (item.stage === "愿景") {
          ctx.beginPath(); ctx.arc(point.x, point.y, r + 3, 0, TAU); ctx.setLineDash([2, 3]); ctx.stroke(); ctx.setLineDash([]);
        }
        if (item.stage === "规划" && !isCore) {
          ctx.beginPath(); ctx.arc(point.x, point.y, 1.25, 0, TAU); ctx.fillStyle = muted; ctx.fill();
        }
        if (isCore) {
          ctx.globalAlpha = 1; ctx.fillStyle = background; ctx.font = "600 12px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText("AC", point.x, point.y + 4);
        }
        hits.current.push({ id: item.id, x: point.x, y: point.y, z: point.z, radius: Math.max(12, r + 5) });
      });

      const boxes: { x: number; y: number; width: number; height: number }[] = [];
      const priority = (item: NetworkNode) => item.id === current.selected ? 0 : item.id === hovered.current ? 1 : item.id === "ac" ? 2 : item.hub ? 3 : 4;
      const labels = [...points.values()].sort((a, b) => priority(a.node) - priority(b.node) || a.z - b.z);
      labels.forEach((point) => {
        const item = point.node, isSelected = item.id === current.selected, isHovered = item.id === hovered.current;
        if (!item.hub && !isSelected && !isHovered && !featured.has(item.id)) return;
        ctx.font = `${item.hub ? 500 : 400} ${item.id === "ac" ? 16 : 12}px system-ui, sans-serif`;
        const labelWidth = ctx.measureText(item.name).width;
        const y = point.y + (item.id === "ac" ? 42 : item.hub ? 27 : 23);
        const box = { x: point.x - labelWidth / 2 - 4, y: y - 14, width: labelWidth + 8, height: 20 };
        if (box.x < 4 || box.x + box.width > width - 4 || box.y < 0 || box.y + box.height > height) return;
        const overlaps = boxes.some((other) => box.x < other.x + other.width && box.x + box.width > other.x && box.y < other.y + other.height && box.y + box.height > other.y);
        if (!isSelected && !isHovered && overlaps) return;
        boxes.push(box);
        ctx.globalAlpha = .92; ctx.fillStyle = background; ctx.fillRect(box.x, box.y, box.width, box.height);
        ctx.globalAlpha = 1; ctx.fillStyle = isSelected || isHovered || item.id === "ac" ? accent : item.hub ? text : muted;
        ctx.textAlign = "center"; ctx.fillText(item.name, point.x, y);
      });
      ctx.globalAlpha = 1;
      if (firstDraw) { firstDraw = false; setReady(true); }
      if (animated) schedule();
    };

    const resize = () => {
      const bounds = scene.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, bounds.width); height = Math.max(1, bounds.height);
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); schedule();
    };
    const wheel = (event: WheelEvent) => {
      // Let page scrolling continue until the visitor deliberately focuses the scene.
      if (document.activeElement !== canvas) return;
      event.preventDefault(); view.current.zoom = Math.max(.65, Math.min(1.75, view.current.zoom * Math.exp(-event.deltaY * .001)));
      schedule();
    };
    const observeVisibility = () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else { lastFrame = 0; schedule(); } };
    const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(scene);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) { lastFrame = 0; schedule(); } else { cancelAnimationFrame(frame); frame = 0; }
    });
    visibilityObserver.observe(scene);
    canvas.addEventListener("wheel", wheel, { passive: false });
    document.addEventListener("visibilitychange", observeVisibility);
    wake.current = schedule; resize();
    return () => {
      disposed = true; cancelAnimationFrame(frame); resizeObserver.disconnect(); visibilityObserver.disconnect();
      canvas.removeEventListener("wheel", wheel); document.removeEventListener("visibilitychange", observeVisibility); wake.current = () => {};
    };
  }, []);

  const pick = (x: number, y: number) => hits.current.filter((point) => Math.hypot(point.x - x, point.y - y) <= point.radius).sort((a, b) => a.z - b.z)[0]?.id;
  const resetView = () => { view.current = { yaw: .14, pitch: -.08, zoom: 1 }; wake.current(); };
  const zoom = (factor: number) => { view.current.zoom = Math.max(.65, Math.min(1.75, view.current.zoom * factor)); wake.current(); };
  return <figure className={styles.root} aria-labelledby={`${id}-title`}>
    <figcaption className={styles.caption}><span id={`${id}-title`}>AGENTCENTER / SUPERAGENT VISION</span><span className={styles.captionDot} aria-hidden="true" /></figcaption>
    <div ref={sceneRef} className={styles.scene}>
      {!ready && <StaticNetwork />}
      <canvas ref={canvasRef} className={`${styles.canvas} ${!ready ? styles.pending : ""}`} tabIndex={0} role="application"
        aria-label="超级智能体终局三维网络。拖动旋转，点击节点查看；方向键旋转，加减号缩放，Home 复位。也可用下方选择器探索节点。"
        onPointerDown={(event) => {
          event.currentTarget.focus({ preventScroll: true }); event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, y: event.clientY, originX: event.clientX, originY: event.clientY, moved: false };
        }}
        onPointerMove={(event) => {
          const bounds = event.currentTarget.getBoundingClientRect();
          if (drag.current) {
            const d = drag.current;
            d.moved ||= Math.hypot(event.clientX - d.originX, event.clientY - d.originY) > 5;
            if (d.moved) { view.current.yaw += (event.clientX - d.x) * .006; view.current.pitch = Math.max(-1.2, Math.min(1.2, view.current.pitch + (event.clientY - d.y) * .006)); }
            d.x = event.clientX; d.y = event.clientY;
          } else {
            hovered.current = pick(event.clientX - bounds.left, event.clientY - bounds.top);
            event.currentTarget.style.cursor = hovered.current ? "pointer" : "grab";
          }
          wake.current();
        }}
        onPointerUp={(event) => {
          if (drag.current && !drag.current.moved) {
            const bounds = event.currentTarget.getBoundingClientRect(), found = pick(event.clientX - bounds.left, event.clientY - bounds.top);
            if (found) setSelected(found);
          }
          drag.current = null; wake.current();
        }}
        onPointerCancel={() => { drag.current = null; wake.current(); }}
        onPointerLeave={() => { hovered.current = undefined; wake.current(); }}
        onKeyDown={(event) => {
          const key = event.key;
          if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "+", "=", "-", "Home"].includes(key)) return;
          event.preventDefault();
          if (key === "ArrowLeft") view.current.yaw -= .1;
          if (key === "ArrowRight") view.current.yaw += .1;
          if (key === "ArrowUp") view.current.pitch = Math.max(-1.2, view.current.pitch - .1);
          if (key === "ArrowDown") view.current.pitch = Math.min(1.2, view.current.pitch + .1);
          if (key === "+" || key === "=") zoom(1.15);
          if (key === "-") zoom(1 / 1.15);
          if (key === "Home") resetView();
          wake.current();
        }}
      />
    </div>
    <div className={styles.detail} aria-live="polite" aria-atomic="true">
      <div><strong>{node.name}</strong><span>{networkGroups[node.group]} · {stageNames[node.stage]}</span></div>
      <p>{selected === "ac" ? "一个意图，连接终端、智能体与真实世界。" : node.role}</p>
    </div>
    <div className={styles.toolbar}>
      <div className={styles.controls}>
        <button type="button" aria-label="缩小三维网络" onClick={() => zoom(1 / 1.15)}>−</button>
        <button type="button" aria-label="放大三维网络" onClick={() => zoom(1.15)}>+</button>
        <button type="button" onClick={resetView}>复位</button>
        <button type="button" aria-pressed={paused || reducedMotion} disabled={reducedMotion} onClick={() => setPaused((value) => !value)} title={reducedMotion ? "遵循系统的减少动态效果设置" : undefined}>{paused || reducedMotion ? "播放" : "暂停"}</button>
      </div>
    </div>
    <label className={styles.srOnly}>用列表探索全部节点<select aria-label="探索网络节点" value={selected} onChange={(event) => setSelected(event.target.value)}>{networkNodes.map((item) => <option key={item.id} value={item.id}>{item.name} · {networkGroups[item.group]}</option>)}</select></label>
  </figure>;
}
