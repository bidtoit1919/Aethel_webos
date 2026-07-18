import React, { useEffect, useRef, useState } from "react";
import { useAethel, THEMES } from "../../store/aethelStore.jsx";

const MODULES = ["launcher", "memory", "ai", "workspace", "settings", "terminal"];

const HELP = [
  "available commands:",
  "  help                · this list",
  "  status              · live system status",
  "  scan                · re-run hardware calibration sweep",
  "  memory              · show memory graph summary",
  "  nodes [filter]      · list memory nodes",
  "  note <text>         · capture a note → memory",
  "  ai <prompt>         · ask Aethel directly",
  "  open <module>       · switch to a module",
  "  mode <Nano|Core|Prime> · change intelligence mode",
  "  theme <name>        · change theme",
  "  prime               · request sovereign mode lift",
  "  who                 · identity check",
  "  time                · current local time",
  "  echo <text>         · echo text",
  "  reset               · factory wipe (with confirm)",
  "  clear               · clear console",
];

function makeStatus(state) {
  const flavor = state.flavor || "Core";
  const up = Math.floor((Date.now() - state.bootedAt) / 1000);
  const h = String(Math.floor(up / 3600)).padStart(2, "0");
  const m = String(Math.floor((up % 3600) / 60)).padStart(2, "0");
  const s = String(up % 60).padStart(2, "0");
  return [
    `aethel/${flavor.toLowerCase()} · sovereign-mesh online`,
    `cpu     : ${state.hardware?.cpu || "—"}`,
    `gpu     : ${state.hardware?.gpu || "—"}`,
    `memory  : ${state.hardware?.ram || "—"}`,
    `npu     : ${state.hardware?.npu || "—"}`,
    `uptime  : ${h}:${m}:${s}`,
    `nodes   : ${state.memoryNodes.length}`,
    `edges   : ${state.memoryLinks.length}`,
    `notes   : ${state.notes.length}`,
    `policy  : stealth-runtime [${state.stealth ? "on" : "off"}], cloud-egress [${
      state.externalEgress ? "on" : "off"
    }]`,
  ];
}

export default function Terminal() {
  const { state, ...a } = useAethel();
  const [lines, setLines] = useState([
    {
      kind: "out",
      text: `Aethel ${state.flavor || "Core"} shell · type 'help' to begin.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState([]);
  const [hIndex, setHIndex] = useState(-1);
  const [pendingReset, setPendingReset] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  useEffect(() => {
    const focus = (e) => {
      if (e.target.closest?.("input,button,textarea,select")) return;
      inputRef.current?.focus();
    };
    window.addEventListener("click", focus);
    return () => window.removeEventListener("click", focus);
  }, []);

  const out = (text, kind = "out") =>
    setLines((l) => [...l, { kind, text }]);

  const stream = async (chunks, delay = 80) => {
    setBusy(true);
    for (const c of chunks) {
      out(c);
      await new Promise((r) => setTimeout(r, delay));
    }
    setBusy(false);
  };

  const submit = async (raw) => {
    const trimmed = raw.trim();
    out(raw, "in");
    if (!trimmed) return;

    setHistory((h) => [trimmed, ...h].slice(0, 50));
    setHIndex(-1);

    // Reset confirmation flow
    if (pendingReset) {
      if (/^y(es)?$/i.test(trimmed)) {
        a.resetAll();
        out("[ok] factory wipe complete. memory & preferences cleared.");
      } else {
        out("[abort] reset cancelled.");
      }
      setPendingReset(false);
      return;
    }

    const [cmd, ...rest] = trimmed.split(/\s+/);
    const arg = rest.join(" ");
    const k = cmd.toLowerCase();

    switch (k) {
      case "help":
        await stream(HELP, 24);
        return;
      case "status":
        await stream(makeStatus(state), 50);
        return;
      case "scan":
        await stream(
          [
            "[probe] logic clusters",
            "[probe] renderer link",
            "[probe] volatile memory",
            "[probe] neural path",
            `[ok]    calibration target: aethel ${state.flavor || "Core"}`,
          ],
          220
        );
        return;
      case "memory":
        await stream(
          [
            `memory ··· nodes:   ${state.memoryNodes.length}`,
            `memory ··· edges:   ${state.memoryLinks.length}`,
            `memory ··· notes:   ${state.notes.length}`,
            `memory ··· last:    ${
              state.notes[0]
                ? new Date(state.notes[0].ts).toLocaleTimeString()
                : "—"
            }`,
          ],
          60
        );
        return;
      case "nodes": {
        const q = arg.toLowerCase();
        const list = state.memoryNodes.filter((n) =>
          q ? n.label.toLowerCase().includes(q) : true
        );
        if (!list.length) {
          out("no matching nodes.");
          return;
        }
        await stream(
          list.slice(0, 40).map((n) => `· [${n.group}] ${n.label}`),
          25
        );
        if (list.length > 40) out(`… and ${list.length - 40} more.`);
        return;
      }
      case "note": {
        if (!arg) {
          out("usage: note <text>");
          return;
        }
        a.addNote(arg);
        out(`[ok] indexed note → memory graph.`);
        return;
      }
      case "ai":
      case "ask": {
        if (!arg) {
          out("usage: ai <prompt>");
          return;
        }
        out("> reasoning…");
        setBusy(true);
        try {
          const reply = await a.submitPrompt(arg);
          const text = (reply || "").trim() || "(no response)";
          // Print line-by-line so it feels streamed
          const lines = text.split(/\n+/).filter(Boolean);
          for (const line of lines) {
            out(line);
            await new Promise((r) => setTimeout(r, 50));
          }
        } catch (err) {
          out(`[error] ${String(err?.message || err)}`);
        } finally {
          setBusy(false);
        }
        return;
      }
      case "open": {
        const m = arg.toLowerCase();
        if (!MODULES.includes(m)) {
          out(`unknown module. available: ${MODULES.join(", ")}`);
          return;
        }
        out(`[ok] switching to ${m}.`);
        a.setActiveModule(m);
        return;
      }
      case "mode": {
        const f = arg
          .toLowerCase()
          .replace(/^./, (c) => c.toUpperCase());
        if (!["Nano", "Core", "Prime"].includes(f)) {
          out("usage: mode <Nano|Core|Prime>");
          return;
        }
        a.setFlavor(f);
        out(`[ok] intelligence mode → ${f}.`);
        return;
      }
      case "theme": {
        const themeName = Object.keys(THEMES).find(
          (t) => t.toLowerCase() === arg.toLowerCase()
        );
        if (!themeName) {
          out(`usage: theme <${Object.keys(THEMES).join("|")}>`);
          return;
        }
        a.setTheme(themeName);
        out(`[ok] theme → ${themeName}.`);
        return;
      }
      case "prime": {
        if (state.flavor === "Prime") {
          await stream(
            ["sovereign tier already active.", "[ok] no action taken."],
            70
          );
        } else {
          await stream(
            [
              "requesting sovereign mode lift…",
              "[warn] hardware below prime threshold.",
              "[hint] override via: mode Prime · or adjust in Settings.",
            ],
            220
          );
        }
        return;
      }
      case "who":
      case "whoami":
        out(
          `operator @ aethel/${(state.flavor || "Core").toLowerCase()} · ${state.memoryNodes.length} nodes indexed`
        );
        return;
      case "time":
        out(`local clock: ${new Date().toLocaleString()}`);
        return;
      case "echo":
        out(arg);
        return;
      case "reset":
        out("[!] this wipes all captured memory, notes, and preferences.");
        out("[?] confirm with 'y' or 'yes', anything else cancels.");
        setPendingReset(true);
        return;
      case "clear":
        setLines([]);
        return;
      default:
        out(`unknown command: ${k}`);
        out("type 'help' for the list.");
    }
  };

  const onKey = (e) => {
    if (busy) return;
    if (e.key === "Enter") {
      submit(input);
      setInput("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHIndex((i) => {
        const next = Math.min(history.length - 1, i + 1);
        setInput(history[next] || "");
        return next;
      });
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setHIndex((i) => {
        const next = Math.max(-1, i - 1);
        setInput(next === -1 ? "" : history[next] || "");
        return next;
      });
    } else if (e.key === "Tab") {
      e.preventDefault();
      const all = [
        "help",
        "status",
        "scan",
        "memory",
        "nodes",
        "note",
        "ai",
        "open",
        "mode",
        "theme",
        "prime",
        "who",
        "time",
        "echo",
        "reset",
        "clear",
      ];
      const m = all.filter((c) => c.startsWith(input.toLowerCase()));
      if (m.length === 1) setInput(m[0] + " ");
    }
  };

  return (
    <div className="p-4 md:p-6 h-full">
      <div className="h-full rounded-2xl bg-black/60 border border-white/10 backdrop-blur-md overflow-hidden flex flex-col">
        <div className="px-4 py-2.5 border-b border-white/5 flex items-center gap-2 text-[11px] uppercase tracking-widest text-gray-500">
          <span className="w-2 h-2 rounded-full bg-rose-500/60" />
          <span className="w-2 h-2 rounded-full bg-amber-400/60" />
          <span className="w-2 h-2 rounded-full bg-emerald-400/60" />
          <span className="ml-2">
            aethel · {(state.flavor || "core").toLowerCase()} · shell
          </span>
        </div>
        <div
          ref={scrollRef}
          className="flex-1 px-4 py-3 font-mono text-[12px] leading-relaxed overflow-y-auto"
        >
          {lines.map((l, i) =>
            l.kind === "in" ? (
              <div key={i} className="text-blue-200">
                <span className="text-blue-400/80">aethel&gt;</span> {l.text}
              </div>
            ) : (
              <div key={i} className="text-blue-100/85 whitespace-pre-wrap">
                {l.text}
              </div>
            )
          )}
          <div className="flex items-center text-blue-200">
            <span className="text-blue-400/80 mr-2">aethel&gt;</span>
            <input
              ref={inputRef}
              autoFocus
              value={input}
              disabled={busy}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKey}
              className="flex-1 bg-transparent outline-none caret-blue-300 placeholder:text-gray-700"
              placeholder={busy ? "" : "type a command · tab to complete"}
            />
            {!busy && (
              <span className="inline-block w-2 h-4 bg-blue-300/80 ml-1 animate-caret" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
