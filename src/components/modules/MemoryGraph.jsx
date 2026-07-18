import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Search,
  Plus,
  Trash2,
  Link2,
  X,
} from "lucide-react";
import { useAethel, computeLayout } from "../../store/aethelStore.jsx";

const COLORS = {
  root: "#60a5fa",
  project: "#818cf8",
  person: "#a78bfa",
  routine: "#34d399",
  note: "#fbbf24",
};

const GROUP_OPTIONS = ["project", "person", "routine", "note"];

export default function MemoryGraph() {
  const { state, addMemoryNode, removeMemoryNode, linkMemory } = useAethel();
  const positions = useMemo(
    () => computeLayout(state.memoryNodes, state.memoryLinks),
    [state.memoryNodes, state.memoryLinks]
  );

  const [tx, setTx] = useState(0);
  const [ty, setTy] = useState(0);
  const [scale, setScale] = useState(1);
  const [hover, setHover] = useState(null);
  const [selected, setSelected] = useState(null);
  const [linking, setLinking] = useState(null); // id of node we're connecting FROM
  const [query, setQuery] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [draft, setDraft] = useState({ label: "", group: "note", connectTo: "self" });
  const dragging = useRef(null);
  const moved = useRef(false);
  const svgRef = useRef(null);
  const wrapRef = useRef(null);

  const onDown = (e) => {
    dragging.current = { x: e.clientX, y: e.clientY, tx, ty };
    moved.current = false;
  };
  const onMove = (e) => {
    if (!dragging.current) return;
    const dx = e.clientX - dragging.current.x;
    const dy = e.clientY - dragging.current.y;
    if (Math.hypot(dx, dy) > 3) moved.current = true;
    setTx(dragging.current.tx + dx);
    setTy(dragging.current.ty + dy);
  };
  const onUp = () => (dragging.current = null);

  useEffect(() => {
    const wheel = (e) => {
      if (!svgRef.current?.contains(e.target)) return;
      e.preventDefault();
      setScale((s) => Math.max(0.5, Math.min(2.4, s - e.deltaY * 0.0015)));
    };
    window.addEventListener("wheel", wheel, { passive: false });
    return () => window.removeEventListener("wheel", wheel);
  }, []);

  const focusedIds = useMemo(() => {
    if (!hover && !selected) return null;
    const anchor = hover || selected;
    const ids = new Set([anchor]);
    state.memoryLinks.forEach(([a, b]) => {
      if (a === anchor) ids.add(b);
      if (b === anchor) ids.add(a);
    });
    return ids;
  }, [hover, selected, state.memoryLinks]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return new Set(
      state.memoryNodes
        .filter((n) => n.label.toLowerCase().includes(q))
        .map((n) => n.id)
    );
  }, [query, state.memoryNodes]);

  const selectedNode = state.memoryNodes.find((n) => n.id === selected);
  const neighbors = useMemo(() => {
    if (!selected) return [];
    const ids = new Set();
    state.memoryLinks.forEach(([a, b]) => {
      if (a === selected) ids.add(b);
      if (b === selected) ids.add(a);
    });
    return state.memoryNodes.filter((n) => ids.has(n.id));
  }, [selected, state.memoryNodes, state.memoryLinks]);

  const [centerX, setCenterX] = useState(0);
  const [centerY, setCenterY] = useState(0);
  useEffect(() => {
    const measure = () => {
      const el = wrapRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setCenterX(rect.width / 2);
      setCenterY(rect.height / 2 - 40);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const handleNodeClick = (id) => {
    if (moved.current) return;
    if (linking && linking !== id) {
      linkMemory(linking, id);
      setLinking(null);
      return;
    }
    setSelected(id === selected ? null : id);
  };

  const handleAdd = () => {
    const label = draft.label.trim();
    if (!label) return;
    const id = addMemoryNode({
      label,
      group: draft.group,
      connectTo: draft.connectTo,
    });
    setSelected(id);
    setDraft({ label: "", group: "note", connectTo: "self" });
    setShowAdd(false);
  };

  return (
    <div ref={wrapRef} className="relative h-full w-full">
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/40 backdrop-blur border border-white/10">
          <Search className="w-3.5 h-3.5 text-gray-500" />
          <input
            placeholder="Filter memory…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="bg-transparent outline-none text-xs w-44 text-white placeholder:text-gray-600"
          />
        </div>
        <button
          onClick={() => setShowAdd((v) => !v)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-500/10 border border-blue-400/30 text-blue-200 hover:bg-blue-500/20 transition text-xs font-medium"
        >
          <Plus className="w-3.5 h-3.5" /> Node
        </button>
      </div>

      <div className="absolute top-4 right-4 z-10 flex items-center gap-1">
        <button
          onClick={() => setScale((s) => Math.max(0.5, s - 0.15))}
          className="p-1.5 rounded-lg bg-black/40 backdrop-blur border border-white/10 hover:border-white/30"
        >
          <ZoomOut className="w-3.5 h-3.5 text-gray-300" />
        </button>
        <button
          onClick={() => setScale((s) => Math.min(2.4, s + 0.15))}
          className="p-1.5 rounded-lg bg-black/40 backdrop-blur border border-white/10 hover:border-white/30"
        >
          <ZoomIn className="w-3.5 h-3.5 text-gray-300" />
        </button>
        <button
          onClick={() => {
            setScale(1);
            setTx(0);
            setTy(0);
          }}
          className="p-1.5 rounded-lg bg-black/40 backdrop-blur border border-white/10 hover:border-white/30"
        >
          <Maximize2 className="w-3.5 h-3.5 text-gray-300" />
        </button>
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="absolute top-16 left-4 z-20 p-3 rounded-xl bg-black/70 backdrop-blur-md border border-white/10 w-72"
          >
            <div className="text-[10px] uppercase tracking-widest text-gray-500 mb-2">
              New memory node
            </div>
            <input
              autoFocus
              value={draft.label}
              onChange={(e) =>
                setDraft((d) => ({ ...d, label: e.target.value }))
              }
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              placeholder="Label…"
              className="w-full px-2.5 py-2 mb-2 text-sm bg-white/[0.04] border border-white/10 rounded-lg outline-none focus:border-blue-400/50 transition"
            />
            <div className="flex gap-1.5 mb-2">
              {GROUP_OPTIONS.map((g) => (
                <button
                  key={g}
                  onClick={() => setDraft((d) => ({ ...d, group: g }))}
                  className={`flex-1 text-[10px] uppercase tracking-widest font-bold py-1.5 rounded-md border transition ${
                    draft.group === g
                      ? "border-white/30 bg-white/10 text-white"
                      : "border-white/5 text-gray-500 hover:text-white"
                  }`}
                  style={{
                    color: draft.group === g ? COLORS[g] : undefined,
                  }}
                >
                  {g}
                </button>
              ))}
            </div>
            <select
              value={draft.connectTo}
              onChange={(e) =>
                setDraft((d) => ({ ...d, connectTo: e.target.value }))
              }
              className="w-full px-2.5 py-2 mb-2 text-xs bg-white/[0.04] border border-white/10 rounded-lg outline-none"
            >
              <option value="">(unconnected)</option>
              {state.memoryNodes.map((n) => (
                <option key={n.id} value={n.id} className="bg-[#0a0a0d]">
                  link to · {n.label}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <button
                onClick={handleAdd}
                className="flex-1 px-3 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-400 text-white text-xs font-bold transition"
              >
                Add node
              </button>
              <button
                onClick={() => setShowAdd(false)}
                className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-gray-300"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <svg
        ref={svgRef}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing select-none"
        onMouseDown={onDown}
        onMouseMove={onMove}
        onMouseUp={onUp}
        onMouseLeave={onUp}
        onClick={(e) => {
          if (e.target === svgRef.current && !moved.current) {
            setSelected(null);
            setLinking(null);
          }
        }}
      >
        <defs>
          <radialGradient id="bg-radial" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(99,102,241,0.18)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0)" />
          </radialGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect width="100%" height="100%" fill="url(#bg-radial)" />

        <g
          transform={`translate(${tx + centerX}, ${ty + centerY}) scale(${scale})`}
        >
          {state.memoryLinks.map(([a, b], i) => {
            const pa = positions[a];
            const pb = positions[b];
            if (!pa || !pb) return null;
            const dim =
              (focusedIds && !(focusedIds.has(a) && focusedIds.has(b))) ||
              (filtered && !(filtered.has(a) || filtered.has(b)));
            return (
              <line
                key={i}
                x1={pa.x}
                y1={pa.y}
                x2={pb.x}
                y2={pb.y}
                stroke={
                  dim ? "rgba(255,255,255,0.05)" : "rgba(129,140,248,0.55)"
                }
                strokeWidth={dim ? 0.6 : 1.2}
                strokeDasharray="2 5"
              >
                <animate
                  attributeName="stroke-dashoffset"
                  from="0"
                  to="-14"
                  dur="4s"
                  repeatCount="indefinite"
                />
              </line>
            );
          })}

          {linking && positions[linking] && (
            <circle
              cx={positions[linking].x}
              cy={positions[linking].y}
              r={22}
              fill="none"
              stroke="rgba(96,165,250,0.7)"
              strokeWidth={1.4}
              strokeDasharray="3 3"
            >
              <animate
                attributeName="r"
                from="22"
                to="32"
                dur="1.2s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                from="0.8"
                to="0"
                dur="1.2s"
                repeatCount="indefinite"
              />
            </circle>
          )}

          {state.memoryNodes.map((n) => {
            const p = positions[n.id];
            if (!p) return null;
            const isSelected = selected === n.id;
            const dim =
              (focusedIds && !focusedIds.has(n.id)) ||
              (filtered && !filtered.has(n.id));
            const color = COLORS[n.group] || "#9ca3af";
            return (
              <g
                key={n.id}
                transform={`translate(${p.x}, ${p.y})`}
                onMouseEnter={() => setHover(n.id)}
                onMouseLeave={() => setHover(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  handleNodeClick(n.id);
                }}
                style={{ cursor: "pointer" }}
              >
                <circle
                  r={(n.r || 9) + 8}
                  fill={color}
                  opacity={dim ? 0.04 : isSelected ? 0.28 : 0.14}
                  filter="url(#glow)"
                />
                <circle
                  r={n.r || 9}
                  fill="#0a0a0d"
                  stroke={color}
                  strokeWidth={isSelected ? 2.4 : dim ? 1 : 1.6}
                  opacity={dim ? 0.45 : 1}
                />
                <circle
                  r={(n.r || 9) * 0.45}
                  fill={color}
                  opacity={dim ? 0.4 : 0.95}
                />
                <text
                  y={(n.r || 9) + 14}
                  textAnchor="middle"
                  fontSize={10}
                  fill={
                    dim ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.85)"
                  }
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontWeight: isSelected ? 700 : 500,
                  }}
                >
                  {n.label}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-4 right-32 z-20 w-72 rounded-2xl bg-black/70 backdrop-blur-md border border-white/10 overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    background: COLORS[selectedNode.group] || "#9ca3af",
                    boxShadow: `0 0 8px ${COLORS[selectedNode.group]}`,
                  }}
                />
                <div className="min-w-0">
                  <div className="label">{selectedNode.group}</div>
                  <div className="text-sm font-medium truncate">
                    {selectedNode.label}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="p-1 rounded-md text-gray-500 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-4">
              <div className="label mb-2">
                Connections · {neighbors.length}
              </div>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {neighbors.length === 0 && (
                  <div className="text-xs text-gray-500">No connections</div>
                )}
                {neighbors.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => setSelected(n.id)}
                    className="w-full text-left text-xs flex items-center gap-2 px-2 py-1 rounded hover:bg-white/5"
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ background: COLORS[n.group] || "#9ca3af" }}
                    />
                    <span className="truncate">{n.label}</span>
                  </button>
                ))}
              </div>
              <div className="mt-3 flex gap-1.5">
                <button
                  onClick={() =>
                    setLinking(linking === selectedNode.id ? null : selectedNode.id)
                  }
                  className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium transition ${
                    linking === selectedNode.id
                      ? "bg-blue-500 text-white"
                      : "bg-white/[0.04] border border-white/10 text-gray-300 hover:border-white/30"
                  }`}
                >
                  <Link2 className="w-3 h-3" />
                  {linking === selectedNode.id ? "Click target…" : "Link"}
                </button>
                <button
                  onClick={() => {
                    if (selectedNode.id === "self") return;
                    removeMemoryNode(selectedNode.id);
                    setSelected(null);
                  }}
                  disabled={selectedNode.id === "self"}
                  className="px-2 py-1.5 rounded-lg bg-rose-500/10 border border-rose-400/20 text-rose-300 hover:bg-rose-500/20 transition disabled:opacity-30 disabled:cursor-not-allowed"
                  title={
                    selectedNode.id === "self"
                      ? "Root node cannot be removed"
                      : "Remove node"
                  }
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-end justify-between text-[10px] uppercase tracking-widest text-gray-500"
      >
        <div className="flex flex-wrap gap-3">
          {Object.entries(COLORS).map(([k, c]) => (
            <span key={k} className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full"
                style={{ background: c, boxShadow: `0 0 6px ${c}` }}
              />
              {k}
            </span>
          ))}
        </div>
        <div>
          {state.memoryNodes.length} nodes · {state.memoryLinks.length} edges ·
          zoom {scale.toFixed(2)}×
        </div>
      </motion.div>
    </div>
  );
}
