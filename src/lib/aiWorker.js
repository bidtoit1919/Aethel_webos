// Aethel's reasoning core — runs in a Web Worker so the UI stays smooth
// while the model thinks. Loads a small, quantized chat model via
// @huggingface/transformers and streams tokens back to the main thread.
//
// Protocol (worker ← main):
//   { type: "load",     model, device }
//   { type: "generate", id, messages, system, maxTokens, temperature }
//   { type: "cancel" }
//
// Protocol (worker → main):
//   { type: "status",   status: "loading"|"ready"|"error", model, device }
//   { type: "progress", data: { status, file, loaded, total, progress } }
//   { type: "token",    id, delta }
//   { type: "done",     id, text }
//   { type: "error",    id?, error }

import {
  pipeline,
  TextStreamer,
  env,
  InterruptableStoppingCriteria,
} from "@huggingface/transformers";

// Stream model weights from the HF hub; never look on disk.
env.allowLocalModels = false;
env.allowRemoteModels = true;

let generator = null;
let currentKey = null; // `${model}|${device}`
let loadingPromise = null;
let stopper = null;

async function load(model, device) {
  const key = `${model}|${device}`;
  if (generator && currentKey === key) return generator;
  if (loadingPromise && currentKey === key) return loadingPromise;

  // Different model/device requested → drop existing pipeline
  if (generator && currentKey !== key) {
    try {
      await generator.dispose?.();
    } catch {
      // ignore
    }
    generator = null;
  }

  currentKey = key;
  self.postMessage({ type: "status", status: "loading", model, device });

  loadingPromise = (async () => {
    try {
      const pipe = await pipeline("text-generation", model, {
        device: device === "auto" ? undefined : device,
        dtype: "q4",
        progress_callback: (p) => {
          self.postMessage({ type: "progress", data: p });
        },
      });
      generator = pipe;
      self.postMessage({ type: "status", status: "ready", model, device });
      return pipe;
    } catch (err) {
      generator = null;
      currentKey = null;
      self.postMessage({
        type: "status",
        status: "error",
        model,
        device,
        error: String(err?.message || err),
      });
      throw err;
    } finally {
      loadingPromise = null;
    }
  })();

  return loadingPromise;
}

async function generate({
  id,
  model,
  device,
  system,
  history = [],
  user,
  maxTokens = 96,
  temperature = 0.7,
}) {
  let pipe;
  try {
    pipe = await load(model, device);
  } catch (err) {
    self.postMessage({
      type: "error",
      id,
      error: `load failed: ${err?.message || err}`,
    });
    return;
  }

  const messages = [
    ...(system ? [{ role: "system", content: system }] : []),
    ...history,
    { role: "user", content: user },
  ];

  let buffer = "";
  const streamer = new TextStreamer(pipe.tokenizer, {
    skip_prompt: true,
    skip_special_tokens: true,
    callback_function: (text) => {
      if (!text) return;
      buffer += text;
      self.postMessage({ type: "token", id, delta: text });
    },
  });

  stopper = new InterruptableStoppingCriteria();

  try {
    await pipe(messages, {
      max_new_tokens: maxTokens,
      do_sample: true,
      temperature,
      top_p: 0.9,
      repetition_penalty: 1.1,
      streamer,
      stopping_criteria: stopper,
      return_full_text: false,
    });
    self.postMessage({ type: "done", id, text: buffer.trim() });
  } catch (err) {
    self.postMessage({
      type: "error",
      id,
      error: String(err?.message || err),
    });
  } finally {
    stopper = null;
  }
}

self.onmessage = (e) => {
  const msg = e.data || {};
  if (msg.type === "load") {
    load(msg.model, msg.device).catch(() => {});
  } else if (msg.type === "generate") {
    generate(msg);
  } else if (msg.type === "cancel") {
    try {
      stopper?.interrupt();
    } catch {
      // ignore
    }
  }
};
