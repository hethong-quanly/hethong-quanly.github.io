/* Biên bản cuộc họp: ghi âm hoặc nhập tệp, nhận dạng Whisper trên máy, xuất Word.
   Mô hình tải từ Hugging Face khi người dùng bấm nhận dạng. Âm thanh không rời máy
   trừ khi họ tự bật chế độ nhanh. */
import { pipeline, env, Tensor } from "../../static/vendor/transformers/transformers.min.js";

const WASM_BASE = new URL("../../static/vendor/transformers/", import.meta.url).href;
const PROXY = "https://morning-night-5d0eknks-ai-proxy.mrphuc2009.workers.dev";
const SR = 16000;
const MODELS = {
  tiny: { id: "onnx-community/whisper-tiny", mb: 44 },
  base: { id: "onnx-community/whisper-base", mb: 80 },
  small: { id: "onnx-community/whisper-small", mb: 252 }
};
const NAME_TO_CODE = {
  english: "en", chinese: "zh", german: "de", spanish: "es", russian: "ru", korean: "ko",
  french: "fr", japanese: "ja", portuguese: "pt", turkish: "tr", polish: "pl", dutch: "nl",
  arabic: "ar", swedish: "sv", italian: "it", indonesian: "id", hindi: "hi", finnish: "fi",
  vietnamese: "vi", hebrew: "he", ukrainian: "uk", malay: "ms", thai: "th", khmer: "km",
  lao: "lo", myanmar: "my", burmese: "my", czech: "cs", romanian: "ro", danish: "da",
  hungarian: "hu", norwegian: "no", greek: "el"
};
const ACCEPT = /\.(mp3|m4a|wav|ogg|webm|mp4)$/i;

const $ = (id) => document.getElementById(id);
function tr(key, vars) {
  const api = window.KNKS_I18N;
  return api && api.t ? api.t(key, vars) : key;
}
function esc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function xml(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function uid() {
  return "s" + Math.random().toString(36).slice(2, 9);
}
function pad(n) { return String(n).padStart(2, "0"); }
function clock(sec) {
  sec = Math.max(0, Math.round(sec || 0));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return (h ? pad(h) + ":" : "") + pad(m) + ":" + pad(s);
}
function fmtWhen(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value || "");
  return m ? m[3] + "/" + m[2] + "/" + m[1] + " " + m[4] + ":" + m[5] : "";
}
function safeName(raw) {
  const s = String(raw || "").trim().replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, " ").slice(0, 80);
  return s || "bien-ban";
}
function toCode(lang) {
  const s = String(lang || "").toLowerCase().trim();
  if (/^[a-z]{2}$/.test(s)) return s;
  return NAME_TO_CODE[s] || "";
}
function langLabel(code) {
  const key = "stt.lang." + code;
  const label = tr(key);
  return label === key ? tr("stt.langCode", { code: code || "?" }) : label;
}
function cleanText(s) {
  let t = String(s || "").replace(/\s+/g, " ").trim();
  t = t.replace(/([\p{L}\p{N}']+)(?:\s+\1){3,}/gu, "$1");
  return t;
}
function bytes(n) {
  if (n < 1024) return n + " B";
  if (n < 1024 * 1024) return (n / 1024).toFixed(0) + " KB";
  return (n / (1024 * 1024)).toFixed(1) + " MB";
}

let speakers = [{ id: "s1", name: "" }];
let segments = [];
let rawBlob = null;
let rawName = "";
let audioSeconds = 0;
let recording = false;
let paused = false;
let accMs = 0;
let tickAt = 0;
let rec = null;
let recStream = null;
let recCtx = null;
let analyser = null;
let meterTimer = 0;
let clockTimer = 0;
let wakeLock = null;
let stopFlag = false;
let asrCache = null;
let lastFile = null;
let pcm = null;
let pcmBlob = null;

function speakerName(sp) {
  const i = speakers.indexOf(sp);
  const typed = (sp.name || "").trim();
  return typed || tr("stt.speaker", { n: String(i + 1) });
}
function readEditor() {
  document.querySelectorAll("[data-seg]").forEach((el) => {
    const seg = segments.find((s) => s.id === el.getAttribute("data-seg"));
    if (!seg) return;
    const area = el.querySelector("textarea");
    const sel = el.querySelector("select");
    if (area) seg.text = area.value;
    if (sel) seg.speakerId = sel.value;
  });
  document.querySelectorAll("[data-spk]").forEach((el) => {
    const sp = speakers.find((s) => s.id === el.getAttribute("data-spk"));
    if (sp) sp.name = el.value;
  });
}
function renderSpeakers() {
  readEditor();
  const box = $("speakers");
  box.innerHTML = speakers.map((sp, i) => (
    '<div class="spk-row"><input data-spk="' + sp.id + '" value="' + esc(sp.name) + '" placeholder="' + esc(tr("stt.speaker", { n: String(i + 1) })) + '" aria-label="' + esc(tr("stt.speaker", { n: String(i + 1) })) + '" />' +
    (speakers.length > 1 ? '<button type="button" class="btn btn-ghost" data-del-spk="' + sp.id + '">' + esc(tr("stt.delSpk")) + "</button>" : "<span></span>") +
    "</div>"
  )).join("");
}
function renderSegments() {
  readEditor();
  const box = $("segments");
  $("emptySeg").hidden = segments.length > 0;
  box.innerHTML = segments.map((seg) => {
    const opts = speakers.map((sp) => '<option value="' + sp.id + '"' + (sp.id === seg.speakerId ? " selected" : "") + ">" + esc(speakerName(sp)) + "</option>").join("");
    return '<article class="seg" data-seg="' + seg.id + '"><div class="seg-top"><span class="time">' +
      clock(seg.start) + "–" + clock(seg.end) + '</span><span class="langchip">' + esc(langLabel(seg.lang)) +
      '</span><select class="seg-spk" aria-label="' + esc(tr("stt.spkAria")) + '">' + opts + "</select></div>" +
      '<textarea>' + esc(seg.text) + "</textarea></article>";
  }).join("");
}
function renderModelHint() {
  const key = $("model").value;
  const meta = MODELS[key] || MODELS.base;
  $("modelHint").textContent = tr("stt.modelHint", { mb: String(meta.mb), id: meta.id });
}
function setBar(pct) {
  $("barWrap").hidden = pct == null;
  if (pct != null) $("bar").style.width = Math.max(0, Math.min(100, pct)) + "%";
}
function setStatus(key, vars) {
  $("status").textContent = key ? tr(key, vars) : "";
}

function bindWake() {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && recording) requestWake();
  });
}
async function requestWake() {
  $("wakeLine").textContent = "";
  if (!navigator.wakeLock || !navigator.wakeLock.request) {
    $("wakeLine").textContent = tr("stt.wakeNo");
    return;
  }
  try {
    wakeLock = await navigator.wakeLock.request("screen");
    $("wakeLine").textContent = tr("stt.wakeOn");
    wakeLock.addEventListener("release", () => {
      if (recording) $("wakeLine").textContent = tr("stt.wakeNo");
    });
  } catch (e) {
    $("wakeLine").textContent = tr("stt.wakeNo");
  }
}
function releaseWake() {
  if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
  if (!recording) $("wakeLine").textContent = "";
}
function onLeave(e) {
  if (!recording) return;
  e.preventDefault();
  e.returnValue = "";
}

function pickMime() {
  if (!window.MediaRecorder) return "";
  const list = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];
  for (let i = 0; i < list.length; i++) {
    if (MediaRecorder.isTypeSupported(list[i])) return list[i];
  }
  return "";
}
function extOf(type, name) {
  if (name && ACCEPT.test(name)) return name.replace(/^.*(\.[^.]+)$/, "$1").toLowerCase();
  if (/mp4|m4a|aac/.test(type)) return ".m4a";
  if (/ogg/.test(type)) return ".ogg";
  if (/wav/.test(type)) return ".wav";
  if (/mpeg|mp3/.test(type)) return ".mp3";
  return ".webm";
}
function showRaw(blob, name) {
  rawBlob = blob;
  rawName = name;
  $("btnRaw").hidden = !blob;
  $("fileInfo").textContent = blob ? tr("stt.fileReady", { name: name, size: bytes(blob.size), dur: clock(audioSeconds) }) : "";
}
async function pcmOf(blob) {
  if (pcmBlob === blob && pcm) return pcm;
  pcm = await fileTo16k(blob);
  pcmBlob = blob;
  return pcm;
}
function resetRecBar() {
  $("recbar").hidden = true;
  $("timer").textContent = "00:00";
  $("level").style.width = "0";
}
async function useFile(file) {
  if (!file) return;
  resetRecBar();
  const name = file.name || ("audio" + extOf(file.type, ""));
  if (file.type && !/audio|video/.test(file.type) && !ACCEPT.test(name)) {
    setStatus("stt.badType");
    return;
  }
  if (!ACCEPT.test(name) && file.type && !/audio|video/.test(file.type)) {
    setStatus("stt.badType");
    return;
  }
  audioSeconds = 0;
  showRaw(file, name);
  setStatus("stt.reading");
  try {
    const audio = await pcmOf(file);
    audioSeconds = audio.length / SR;
  } catch (e) {
    setStatus("stt.decodeFail");
    return;
  }
  showRaw(file, name);
  setStatus("");
}

function loopMeter() {
  if (!analyser) return;
  const data = new Uint8Array(analyser.fftSize);
  const draw = () => {
    if (!recording) return;
    analyser.getByteTimeDomainData(data);
    let sum = 0;
    for (let i = 0; i < data.length; i++) {
      const v = (data[i] - 128) / 128;
      sum += v * v;
    }
    const level = Math.min(100, Math.sqrt(sum / data.length) * 220);
    $("level").style.width = (paused ? 0 : level) + "%";
    meterTimer = requestAnimationFrame(draw);
  };
  draw();
}
function loopClock() {
  clearInterval(clockTimer);
  clockTimer = setInterval(() => {
    const ms = accMs + (recording && !paused ? Date.now() - tickAt : 0);
    $("timer").textContent = clock(ms / 1000);
  }, 250);
}
async function startRec() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
    setStatus("stt.noRec");
    return;
  }
  try {
    recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (e) {
    setStatus("stt.micDeny");
    return;
  }
  recCtx = new AudioContext();
  const src = recCtx.createMediaStreamSource(recStream);
  analyser = recCtx.createAnalyser();
  analyser.fftSize = 1024;
  src.connect(analyser);
  const mime = pickMime();
  let recorder;
  try {
    recorder = new MediaRecorder(recStream, mime ? { mimeType: mime } : undefined);
  } catch (e) {
    recorder = new MediaRecorder(recStream);
  }
  rec = recorder;
  const parts = [];
  recorder.ondataavailable = (ev) => { if (ev.data && ev.data.size) parts.push(ev.data); };
  recorder.onstop = async () => {
    const type = recorder.mimeType || mime || "audio/webm";
    const blob = new Blob(parts, { type: type });
    const name = "ban-ghi" + extOf(type, "");
    audioSeconds = 0;
    showRaw(blob, name);
    try {
      const audio = await pcmOf(blob);
      audioSeconds = audio.length / SR;
    } catch (e) { setStatus("stt.decodeFail"); }
    showRaw(blob, name);
  };
  rec.start(200);
  recording = true;
  paused = false;
  accMs = 0;
  tickAt = Date.now();
  $("recbar").hidden = false;
  $("btnRec").hidden = true;
  $("btnStop").hidden = false;
  const canPause = typeof rec.pause === "function" && typeof rec.resume === "function";
  $("btnPause").hidden = !canPause;
  $("btnPause").textContent = tr("stt.pause");
  window.addEventListener("beforeunload", onLeave);
  loopClock();
  loopMeter();
  requestWake();
  setStatus("stt.recording");
}
function pauseRec() {
  if (!rec) return;
  if (rec.state === "recording") {
    rec.pause();
    paused = true;
    accMs += Date.now() - tickAt;
    $("btnPause").textContent = tr("stt.resume");
    setStatus("stt.paused");
  } else if (rec.state === "paused") {
    rec.resume();
    paused = false;
    tickAt = Date.now();
    $("btnPause").textContent = tr("stt.pause");
    setStatus("stt.recording");
  }
}
function stopRec() {
  recording = false;
  paused = false;
  clearInterval(clockTimer);
  if (meterTimer) cancelAnimationFrame(meterTimer);
  window.removeEventListener("beforeunload", onLeave);
  releaseWake();
  $("btnRec").hidden = false;
  $("btnStop").hidden = true;
  $("btnPause").hidden = true;
  resetRecBar();
  if (rec && rec.state !== "inactive") rec.stop();
  if (recStream) recStream.getTracks().forEach((t) => t.stop());
  if (recCtx) recCtx.close().catch(() => {});
  rec = null;
  recStream = null;
  recCtx = null;
  analyser = null;
  setStatus("");
}

async function fileTo16k(file) {
  const ctx = new AudioContext();
  let audio;
  try {
    const buf = await file.arrayBuffer();
    audio = await ctx.decodeAudioData(buf.slice(0));
  } catch (e) {
    await ctx.close().catch(() => {});
    throw e;
  }
  const rate = audio.sampleRate;
  const chs = audio.numberOfChannels;
  const len = audio.length;
  const mono = new Float32Array(len);
  for (let c = 0; c < chs; c++) {
    const ch = audio.getChannelData(c);
    for (let i = 0; i < len; i++) mono[i] += ch[i] / chs;
  }
  await ctx.close().catch(() => {});
  if (rate === SR) return mono;
  const outLen = Math.max(1, Math.round(len * SR / rate));
  const out = new Float32Array(outLen);
  const ratio = rate / SR;
  for (let i = 0; i < outLen; i++) {
    const x = i * ratio;
    const i0 = Math.floor(x);
    const i1 = Math.min(i0 + 1, len - 1);
    const f = x - i0;
    out[i] = mono[i0] * (1 - f) + mono[i1] * f;
  }
  return out;
}

function configureWasm(kind) {
  const wasm = env.backends && env.backends.onnx && env.backends.onnx.wasm;
  if (!wasm) return;
  const suffix = kind === "webgpu" ? ".jsep" : ".asyncify";
  wasm.wasmPaths = {
    mjs: WASM_BASE + "ort-wasm-simd-threaded" + suffix + ".mjs",
    wasm: WASM_BASE + "ort-wasm-simd-threaded" + suffix + ".wasm"
  };
  wasm.numThreads = 1;
}
async function hasWebGPU() {
  if (!navigator.gpu || !navigator.gpu.requestAdapter) return false;
  try { return !!(await navigator.gpu.requestAdapter()); } catch (e) { return false; }
}
async function loadAsr(modelId, onProgress) {
  env.allowLocalModels = false;
  env.allowRemoteModels = true;
  if (asrCache && asrCache.id === modelId) return asrCache;
  if (asrCache && asrCache.pipe && asrCache.pipe.dispose) {
    try { await asrCache.pipe.dispose(); } catch (e) { /* keep going */ }
  }
  asrCache = null;
  const gpu = await hasWebGPU();
  const attempts = gpu ? ["webgpu", "wasm"] : ["wasm"];
  let lastErr = null;
  for (let i = 0; i < attempts.length; i++) {
    const device = attempts[i];
    configureWasm(device);
    try {
      const pipe = await pipeline("automatic-speech-recognition", modelId, {
        dtype: "q8",
        device: device,
        progress_callback: onProgress
      });
      asrCache = { id: modelId, device: device, pipe: pipe };
      return asrCache;
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error("model");
}
async function detectLang(pipe, audio) {
  const model = pipe.model;
  const cfg = model.generation_config || {};
  const feat = await pipe.processor(audio);
  const start = cfg.decoder_start_token_id;
  const dec = new Tensor("int64", BigInt64Array.from([BigInt(start)]), [1, 1]);
  const out = await model({ input_features: feat.input_features, decoder_input_ids: dec });
  const logits = out.logits;
  const data = logits.data;
  const vocab = logits.dims[logits.dims.length - 1];
  const offset = (logits.dims[1] - 1) * vocab;
  let best = -Infinity;
  let token = "";
  const map = cfg.lang_to_id || {};
  Object.keys(map).forEach((tok) => {
    const score = data[offset + Number(map[tok])];
    if (score > best) { best = score; token = tok; }
  });
  const m = /<\|([a-z]{2})\|>/.exec(token);
  return m ? m[1] : "en";
}
async function transcribeLocal(audio, onChunk) {
  const modelKey = $("model").value;
  const meta = MODELS[modelKey] || MODELS.base;
  const forced = $("lang").value === "auto" ? "" : $("lang").value;
  const task = $("optTranslate").checked ? "translate" : "transcribe";
  const loaded = await loadAsr(meta.id, (info) => {
    if (!info) return;
    if (info.status === "progress" || info.status === "progress_total") {
      const pct = info.progress || 0;
      setBar(pct);
      const loadedMb = info.loaded ? (info.loaded / (1024 * 1024)).toFixed(1) : "0";
      const totalMb = info.total ? (info.total / (1024 * 1024)).toFixed(0) : String(meta.mb);
      setStatus("stt.downloading", { mb: loadedMb, total: totalMb, name: modelKey });
    } else if (info.status === "initiate" || info.status === "download") {
      setStatus("stt.downloading", { mb: "0", total: String(meta.mb), name: modelKey });
    }
  });
  setStatus("stt.device", { device: tr(loaded.device === "webgpu" ? "stt.webgpu" : "stt.wasm") });
  const pipe = loaded.pipe;
  const win = 30 * SR;
  const hop = 25 * SR;
  const out = [];
  const steps = Math.max(1, Math.ceil(audio.length / hop));
  let n = 0;
  for (let offset = 0; offset < audio.length; offset += hop) {
    if (stopFlag) break;
    const end = Math.min(offset + win, audio.length);
    const slice = audio.subarray(offset, end);
    const copy = new Float32Array(slice);
    n += 1;
    onChunk(n, steps);
    let lang = forced || await detectLang(pipe, copy);
    const result = await pipe(copy, {
      return_timestamps: true,
      language: lang,
      task: task,
      chunk_length_s: 0
    });
    const sliceDur = copy.length / SR;
    const keepFrom = offset === 0 ? 0 : 5;
    const chunks = result.chunks && result.chunks.length ? result.chunks : [{ text: result.text, timestamp: [0, sliceDur] }];
    chunks.forEach((ch) => {
      const a0 = ch.timestamp && ch.timestamp[0] != null ? ch.timestamp[0] : 0;
      const b0 = ch.timestamp && ch.timestamp[1] != null ? ch.timestamp[1] : sliceDur;
      const mid = (a0 + b0) / 2;
      if (mid < keepFrom) return;
      const text = cleanText(ch.text);
      if (!text) return;
      out.push({
        id: uid(),
        start: Math.round((offset / SR + a0) * 100) / 100,
        end: Math.round((offset / SR + Math.max(b0, a0)) * 100) / 100,
        text: text,
        lang: lang,
        speakerId: speakers[0].id
      });
    });
    if (end >= audio.length) break;
  }
  return out;
}

async function transcribeOnline(file) {
  const max = 25 * 1024 * 1024;
  if (file.size > max) throw new Error("big");
  const body = new FormData();
  body.append("file", file, rawName || "audio.webm");
  body.append("model", $("onlineModel").value);
  if ($("lang").value !== "auto") body.append("language", $("lang").value);
  const ctrl = new AbortController();
  const watch = setInterval(() => { if (stopFlag) ctrl.abort(); }, 300);
  let res;
  try {
    res = await fetch(PROXY + "/api/transcribe", { method: "POST", body: body, signal: ctrl.signal });
  } finally {
    clearInterval(watch);
  }
  if (stopFlag) throw new Error("stop");
  if (!res.ok) throw new Error("http" + res.status);
  const data = await res.json();
  const lang = toCode(data.language) || ($("lang").value !== "auto" ? $("lang").value : "");
  const list = Array.isArray(data.segments) && data.segments.length ? data.segments : [{ start: 0, end: data.duration || audioSeconds || 0, text: data.text || "" }];
  return list.map((seg) => ({
    id: uid(),
    start: Number(seg.start) || 0,
    end: Number(seg.end) || Number(seg.start) || 0,
    text: cleanText(seg.text),
    lang: lang,
    speakerId: speakers[0].id
  })).filter((seg) => seg.text);
}

async function recognize() {
  if (!rawBlob) { setStatus("stt.needAudio"); return; }
  readEditor();
  stopFlag = false;
  $("btnGo").disabled = true;
  $("btnCancel").hidden = false;
  setBar(2);
  try {
    let audio = null;
    if (!$("optOnline").checked) {
      setStatus("stt.decoding");
      audio = await pcmOf(rawBlob);
      audioSeconds = audio.length / SR;
      const minutes = audioSeconds / 60;
      if (minutes > 180) { setStatus("stt.tooLong"); return; }
      if (minutes > 20 && !window.confirm(tr("stt.longConfirm", { n: String(Math.round(minutes)) }))) {
        setStatus("");
        return;
      }
      segments = await transcribeLocal(audio, (n, total) => {
        setBar(5 + (n / total) * 95);
        setStatus("stt.chunk", { n: String(n), total: String(total) });
      });
    } else {
      setStatus("stt.sending");
      setBar(30);
      segments = await transcribeOnline(rawBlob);
      setBar(100);
    }
    if (!segments.length) setStatus("stt.emptyOut");
    else setStatus("stt.done", { n: String(segments.length) });
    renderSegments();
  } catch (e) {
    if (stopFlag || (e && e.name === "AbortError") || (e && e.message === "stop")) setStatus("stt.stopped");
    else if (e && e.message === "big") setStatus("stt.tooBig");
    else if ($("optOnline").checked) setStatus("stt.onlineFail");
    else setStatus("stt.fail");
  } finally {
    $("btnGo").disabled = false;
    $("btnCancel").hidden = true;
    if (!stopFlag) setBar(null);
  }
}

function field(id) { return ($(id).value || "").trim(); }
function linesOf(text) { return String(text || "").split(/\n/).map((s) => s.trim()).filter(Boolean); }
function groupedBlocks() {
  readEditor();
  const group = $("optGroup").checked;
  const blocks = [];
  segments.forEach((seg) => {
    const sp = speakers.find((s) => s.id === seg.speakerId) || speakers[0];
    const name = speakerName(sp);
    const prev = blocks[blocks.length - 1];
    if (group && prev && prev.speakerId === seg.speakerId && prev.lang === seg.lang) {
      prev.end = seg.end;
      prev.lines.push(seg.text);
    } else {
      blocks.push({ speakerId: seg.speakerId, name: name, lang: seg.lang, start: seg.start, end: seg.end, lines: [seg.text] });
    }
  });
  return blocks;
}
function blockLine(block) {
  const lang = block.lang ? " · " + langLabel(block.lang) : "";
  return "[" + clock(block.start) + "–" + clock(block.end) + "] " + block.name + lang;
}
function transcriptPlain() {
  return groupedBlocks().map((b) => blockLine(b) + "\n" + b.lines.join("\n")).join("\n\n");
}

function p(text, opts) {
  opts = opts || {};
  const align = opts.align || "left";
  const size = opts.size || 26;
  const after = opts.after == null ? 80 : opts.after;
  const fonts = '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>';
  const rPr = "<w:rPr>" + fonts + (opts.bold ? "<w:b/>" : "") + (opts.italic ? "<w:i/>" : "") +
    '<w:sz w:val="' + size + '"/><w:szCs w:val="' + size + '"/></w:rPr>';
  const runs = String(text == null ? "" : text).split("\n").map((line, i) => (
    (i ? "<w:r>" + rPr + "<w:br/></w:r>" : "") + "<w:r>" + rPr + '<w:t xml:space="preserve">' + xml(line) + "</w:t></w:r>"
  )).join("");
  return '<w:p><w:pPr><w:jc w:val="' + align + '"/><w:spacing w:before="0" w:after="' + after + '" w:line="276" w:lineRule="auto"/></w:pPr>' + runs + "</w:p>";
}
function cell(paragraphs, width) {
  return '<w:tc><w:tcPr><w:tcW w:w="' + width + '" w:type="dxa"/></w:tcPr>' + paragraphs + "</w:tc>";
}
function twoCol(leftXml, rightXml) {
  return '<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>' +
    ["top", "left", "bottom", "right", "insideH", "insideV"].map((edge) => '<w:' + edge + ' w:val="nil"/>').join("") +
    '</w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="4680"/><w:gridCol w:w="4680"/></w:tblGrid><w:tr>' +
    cell(leftXml, "4680") + cell(rightXml, "4680") + "</w:tr></w:tbl>";
}
function blankOr(value) {
  return value ? value : "…………………………";
}
async function buildDocx(kind) {
  const title = field("fMeet");
  const org = field("fOrg");
  const place = field("fPlace");
  const chair = field("fChair");
  const clerk = field("fClerk");
  const attend = linesOf($("fAttend").value);
  const conclusion = $("fSum").value.trim();
  const blocks = groupedBlocks();
  let body = "";
  if (kind === "minutes") {
    const left = p(org ? org.toUpperCase() : " ", { align: "center", bold: true, size: 24, after: 0 }) +
      p(org ? "————" : " ", { align: "center", size: 24, after: 0 });
    const right = p(tr("stt.doc.nation"), { align: "center", bold: true, size: 24, after: 0 }) +
      p(tr("stt.doc.motto"), { align: "center", bold: true, italic: true, size: 24, after: 0 }) +
      p("————", { align: "center", size: 24, after: 120 });
    body += twoCol(left, right);
    body += p(tr("stt.doc.title"), { align: "center", bold: true, size: 32, after: 60 });
    if (title) body += p(title, { align: "center", bold: true, size: 28, after: 160 });
    const rows = [
      [tr("stt.f.meet"), blankOr(title)],
      [tr("stt.f.start"), blankOr(fmtWhen($("fStart").value))],
      [tr("stt.f.end"), blankOr(fmtWhen($("fEnd").value))],
      [tr("stt.f.place"), blankOr(place)],
      [tr("stt.f.chair"), blankOr(chair)],
      [tr("stt.f.clerk"), blankOr(clerk)]
    ];
    rows.forEach((row) => { body += p(row[0] + ": " + row[1], { size: 26, after: 40 }); });
    body += p(tr("stt.f.attend") + ":", { bold: true, size: 26, after: 40 });
    body += p(attend.length ? attend.map((line) => "– " + line).join("\n") : "…………………………", { size: 26, after: 160 });
    body += p(tr("stt.doc.content"), { bold: true, size: 28, after: 60 });
    body += p(tr("stt.doc.noDiar"), { italic: true, size: 22, after: 80 });
  } else {
    body += p(tr("stt.doc.plainTitle"), { align: "center", bold: true, size: 32, after: 80 });
    if (title) body += p(title, { align: "center", size: 26, after: 120 });
  }
  if (!blocks.length) body += p("…………………………", { size: 26, after: 80 });
  blocks.forEach((block) => {
    body += p(blockLine(block), { bold: true, size: 24, after: 40 });
    body += p(block.lines.join("\n"), { size: 26, after: 120 });
  });
  if (kind === "minutes") {
    body += p(tr("stt.doc.conclusion"), { bold: true, size: 28, after: 60 });
    body += p(conclusion || "…………………………", { size: 26, after: 200 });
    const sign = (role, name) => p(role, { align: "center", bold: true, size: 26, after: 0 }) +
      p(tr("stt.doc.sign"), { align: "center", italic: true, size: 22, after: 0 }) +
      p(" ", { align: "center", after: 0 }) + p(" ", { align: "center", after: 0 }) + p(" ", { align: "center", after: 0 }) +
      p(name || " ", { align: "center", bold: true, size: 26, after: 0 });
    body += twoCol(sign(tr("stt.doc.clerk"), clerk), sign(tr("stt.doc.chair"), chair));
  }
  body += '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1418" w:header="720" w:footer="720"/></w:sectPr>';
  const documentXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + body + "</w:body></w:document>";
  const JSZip = await window.CongCu.jszip();
  const zip = new JSZip();
  zip.file("[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
    '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
    "</Types>");
  zip.file("_rels/.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
    '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
    "</Relationships>");
  zip.file("word/_rels/document.xml.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>');
  zip.file("word/document.xml", documentXml);
  zip.file("docProps/core.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>' +
    xml(title || tr("stt.doc.title")) + "</dc:title></cp:coreProperties>");
  return zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
}

function downloadBlob(blob, name) {
  if (window.CongCu && CongCu.download) CongCu.download(blob, name);
  else {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
}
async function exportFile(kind) {
  readEditor();
  const base = safeName(field("fMeet"));
  try {
    let blob, name, mime;
    if (kind === "txt") {
      blob = new Blob([transcriptPlain()], { type: "text/plain;charset=utf-8" });
      name = base + ".txt";
      mime = "text/plain";
    } else {
      blob = await buildDocx(kind);
      name = base + (kind === "minutes" ? "-bien-ban.docx" : "-loi-thoai.docx");
      mime = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    }
    lastFile = { blob: blob, name: name, mime: mime };
    downloadBlob(blob, name);
    $("outStatus").textContent = tr("stt.saved", { name: name });
  } catch (e) {
    $("outStatus").textContent = tr("stt.exportFail");
  }
}
async function shareLast() {
  if (!lastFile) await exportFile("minutes");
  if (!lastFile) return;
  const file = new File([lastFile.blob], lastFile.name, { type: lastFile.mime });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: lastFile.name });
      $("outStatus").textContent = tr("stt.shared");
      return;
    }
  } catch (e) {
    if (e && e.name === "AbortError") return;
  }
  $("outStatus").textContent = tr("stt.shareFail");
}

async function draftConclusion() {
  readEditor();
  if (!$("optSum").checked) { $("sumStatus").textContent = tr("stt.sumNeed"); return; }
  const text = segments.map((s) => s.text).join("\n").trim();
  if (!text) { $("sumStatus").textContent = tr("stt.needText"); return; }
  if (!window.confirm(tr("stt.sumConfirm"))) return;
  $("btnSum").disabled = true;
  $("sumStatus").textContent = tr("stt.sumWait");
  try {
    const res = await fetch(PROXY + "/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system: tr("stt.sumSystem"),
        messages: [{ role: "user", content: text.slice(0, 12000) }],
        max_tokens: 700,
        temperature: 0.2
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.content) throw new Error("ai");
    $("fSum").value = String(data.content).trim();
    $("sumStatus").textContent = tr("stt.sumDone");
  } catch (e) {
    $("sumStatus").textContent = tr("stt.sumFail");
  } finally {
    $("btnSum").disabled = false;
  }
}

function prefillOrg() {
  const input = $("fOrg");
  if (input.value) return;
  const api = window.KNKS_DONVI;
  if (!api || typeof api.get !== "function" || typeof api.info !== "function") return;
  const chosen = api.get();
  if (!chosen) return;
  const info = api.info(chosen);
  if (info && info.ten) input.value = info.ten;
}
function syncOnline() {
  const on = $("optOnline").checked;
  $("onlineModelWrap").hidden = !on;
  $("model").disabled = on;
  $("optTranslate").disabled = on;
}
function wire() {
  window.CongCu.setupDrop($("drop"), (files) => { if (files[0]) useFile(files[0]); });
  $("btnPick").addEventListener("click", () => $("file").click());
  $("file").addEventListener("change", () => { if ($("file").files[0]) useFile($("file").files[0]); $("file").value = ""; });
  $("btnRec").addEventListener("click", startRec);
  $("btnPause").addEventListener("click", pauseRec);
  $("btnStop").addEventListener("click", stopRec);
  $("btnRaw").addEventListener("click", () => { if (rawBlob) downloadBlob(rawBlob, rawName); });
  $("model").addEventListener("change", renderModelHint);
  $("optOnline").addEventListener("change", () => {
    if ($("optOnline").checked && !window.confirm(tr("stt.onlineConfirm"))) $("optOnline").checked = false;
    syncOnline();
  });
  $("btnGo").addEventListener("click", recognize);
  $("btnCancel").addEventListener("click", () => { stopFlag = true; setStatus("stt.stopping"); });
  $("btnAddSpk").addEventListener("click", () => {
    readEditor();
    speakers.push({ id: uid(), name: "" });
    renderSpeakers();
    renderSegments();
  });
  $("speakers").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-del-spk]");
    if (!btn || speakers.length < 2) return;
    readEditor();
    const id = btn.getAttribute("data-del-spk");
    speakers = speakers.filter((sp) => sp.id !== id);
    segments.forEach((seg) => { if (seg.speakerId === id) seg.speakerId = speakers[0].id; });
    renderSpeakers();
    renderSegments();
  });
  $("speakers").addEventListener("input", () => { readEditor(); renderSegments(); });
  $("btnSum").addEventListener("click", draftConclusion);
  $("btnMinutes").addEventListener("click", () => exportFile("minutes"));
  $("btnPlain").addEventListener("click", () => exportFile("plain"));
  $("btnTxt").addEventListener("click", () => exportFile("txt"));
  $("btnShare").addEventListener("click", shareLast);
  prefillOrg();
  bindWake();
  syncOnline();
  const paint = () => { renderModelHint(); renderSpeakers(); renderSegments(); };
  const arm = () => {
    paint();
    if (window.KNKS_I18N && KNKS_I18N.onChange) KNKS_I18N.onChange(paint);
  };
  if (window.KNKS_I18N) arm();
  else {
    let n = 0;
    const timer = setInterval(() => {
      n += 1;
      if (window.KNKS_I18N || n > 80) { clearInterval(timer); arm(); }
    }, 50);
  }
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
else wire();
