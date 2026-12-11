import { chromium } from "@playwright/test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const tmp = path.join(os.tmpdir(), "ai4all-video");
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });

const slides = [
  {
    kicker: "AI FUNDAMENTALS · LESSON 1",
    title: "AI is already around you",
    body: "Search results, maps, subtitles and fraud alerts all rely on artificial intelligence.",
    art: `<div class="orbit"><span></span><span></span><span></span><i></i></div>`,
    narration:
      "Artificial intelligence is already part of everyday life. Search results, maps, video subtitles and bank fraud alerts all use it. But how does it actually work?",
  },
  {
    kicker: "THE CORE IDEA",
    title: "Patterns, not opinions",
    body: "An AI system learns patterns from data, then uses them to predict or suggest. Most AI is narrow: strong at one task.",
    art: `<div class="flow"><div class="pill">Your data</div><b>→</b><div class="pill accent">Patterns</div><b>→</b><div class="pill">A prediction</div></div>`,
    narration:
      "AI systems do not think like people. They find patterns in large amounts of data, then use those patterns to predict or suggest. Most AI in daily use is narrow. It is strong at one task.",
  },
  {
    kicker: "MACHINE LEARNING",
    title: "Learning from examples",
    body: "Show a model many labelled photos. It learns the differences, then labels a photo it has never seen.",
    art: `<div class="cards"><span>cat</span><span>dog</span><span>cat</span><span>dog</span><span class="q">?</span></div>`,
    narration:
      "Machine learning improves from examples. Show a model many labelled photos of cats and dogs. It learns the visual differences, then labels a photo it has never seen before.",
  },
  {
    kicker: "GENERATIVE AI",
    title: "Confident, not always correct",
    body: "Generative tools draft text, images and code by predicting likely patterns. Check names, numbers and sources.",
    art: `<div class="quote">“A model predicts the next token, one step at a time.”<small>Verify the output before you use it.</small></div>`,
    narration:
      "Generative AI creates new text, images or code by predicting likely patterns. It can sound confident and still be wrong. So check names, dates, numbers and sources before you rely on a draft.",
  },
  {
    kicker: "RESPONSIBLE AI",
    title: "Keep a person accountable",
    body: "Protect private data. Say when a tool helped. Review the decision before it affects someone.",
    art: `<div class="principles"><span>Privacy</span><span>Transparency</span><span>Accountability</span></div>`,
    narration:
      "Use AI responsibly. Protect private data. Say when a tool helped, and keep a person accountable for the decision. That is AI Fundamentals, from Ai4All.",
  },
];

function html(slide, index) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face { font-family: Inter; src: local("Segoe UI"); }
  * { box-sizing: border-box; margin: 0; }
  body { width: 1280px; height: 720px; background: #0d182a; color: white; font-family: "Segoe UI", Arial, sans-serif; overflow: hidden; }
  .frame { position: relative; width: 100%; height: 100%; padding: 64px 72px; display: flex; flex-direction: column; justify-content: space-between;
    background: radial-gradient(900px 500px at 85% 8%, rgba(69,182,168,.16), transparent 60%), linear-gradient(135deg, #0d182a 0%, #16243c 55%, #1e3150 100%); }
  .grid { position: absolute; inset: 0; opacity: .07;
    background-image: linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px);
    background-size: 64px 64px; }
  .ring { position: absolute; border: 1px solid rgba(123,209,198,.25); border-radius: 999px; }
  .r1 { width: 520px; height: 520px; right: -140px; top: -180px; }
  .r2 { width: 360px; height: 360px; right: -60px; top: -100px; }
  .brand { display: flex; align-items: center; gap: 12px; position: relative; }
  .logo { width: 30px; height: 30px; border-radius: 8px; background: #1e3150; display: grid; place-items: center; color: #7bd1c6; font-weight: 700; }
  .brand b { font-size: 19px; letter-spacing: -.03em; }
  .brand small { color: rgba(255,255,255,.4); font-size: 10px; letter-spacing: .18em; text-transform: uppercase; margin-left: 4px; }
  .step { margin-left: auto; color: rgba(255,255,255,.4); font-size: 12px; letter-spacing: .12em; }
  .kicker { color: #7bd1c6; font-size: 12px; font-weight: 700; letter-spacing: .18em; margin-bottom: 14px; position: relative; }
  h1 { font-size: 54px; line-height: 1.05; letter-spacing: -.035em; font-weight: 650; max-width: 720px; position: relative; }
  p.body { margin-top: 16px; font-size: 18px; line-height: 1.55; color: rgba(255,255,255,.6); max-width: 560px; position: relative; }
  .main { position: relative; display: flex; gap: 48px; align-items: flex-end; justify-content: space-between; }
  .art { flex: 0 0 360px; min-height: 220px; display: grid; place-items: center; }
  .orbit { position: relative; width: 250px; height: 250px; }
  .orbit span { position: absolute; inset: 0; border: 1px solid rgba(123,209,198,.3); border-radius: 999px; }
  .orbit span:nth-child(2) { inset: 38px; }
  .orbit span:nth-child(3) { inset: 76px; background: rgba(69,182,168,.12); }
  .orbit i { position: absolute; left: 50%; top: 50%; width: 22px; height: 22px; margin: -11px; border-radius: 999px; background: #7bd1c6; box-shadow: 0 0 40px rgba(123,209,198,.65); }
  .flow { display: flex; align-items: center; gap: 10px; }
  .pill { border: 1px solid rgba(255,255,255,.16); background: rgba(255,255,255,.05); padding: 10px 14px; border-radius: 10px; font-size: 13px; color: rgba(255,255,255,.75); white-space: nowrap; }
  .pill.accent { background: rgba(69,182,168,.16); border-color: rgba(123,209,198,.45); color: #d6f2ee; }
  .flow b { color: #7bd1c6; font-size: 14px; }
  .cards { display: grid; grid-template-columns: repeat(2, 86px); gap: 10px; }
  .cards span { height: 58px; border-radius: 10px; background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.12); display: grid; place-items: center; font-size: 12px; color: rgba(255,255,255,.65); }
  .cards .q { grid-column: span 2; border-color: rgba(123,209,198,.5); color: #7bd1c6; background: rgba(69,182,168,.1); font-size: 22px; font-weight: 700; }
  .quote { border-left: 2px solid #45b6a8; padding: 6px 0 6px 18px; font-size: 16px; line-height: 1.5; color: rgba(255,255,255,.8); max-width: 300px; }
  .quote small { display: block; margin-top: 10px; color: rgba(255,255,255,.4); font-size: 12px; }
  .principles { display: grid; gap: 8px; width: 240px; }
  .principles span { border: 1px solid rgba(123,209,198,.28); background: rgba(69,182,168,.08); border-radius: 9px; padding: 9px 12px; font-size: 13px; color: #d6f2ee; }
  .foot { position: relative; display: flex; justify-content: space-between; color: rgba(255,255,255,.32); font-size: 11px; letter-spacing: .04em; }
  </style></head><body><div class="frame">
    <div class="grid"></div><div class="ring r1"></div><div class="ring r2"></div>
    <div class="brand"><div class="logo">A</div><b>Ai4All</b><small>AI Fundamentals</small><span class="step">${String(index + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}</span></div>
    <div>
      <div class="kicker">${slide.kicker}</div>
      <div class="main"><div><h1>${slide.title}</h1><p class="body">${slide.body}</p></div><div class="art">${slide.art}</div></div>
    </div>
    <div class="foot"><span>A short introduction to artificial intelligence</span><span>Sample lesson · Synthetic demonstration content</span></div>
  </div></body></html>`;
}

const exe = [
  process.env.CHROME_PATH,
  path.join(os.homedir(), "AppData", "Local", "ms-playwright", "chromium-1255", "chrome-win64", "chrome.exe"),
].find((p) => p && fs.existsSync(p));

const browser = await chromium.launch(exe ? { executablePath: exe } : {});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
for (let i = 0; i < slides.length; i += 1) {
  const file = path.join(tmp, `slide-${i + 1}.html`);
  fs.writeFileSync(file, html(slides[i], i));
  await page.goto(`file:///${file.replace(/\\/g, "/")}`, { waitUntil: "load" });
  await page.screenshot({ path: path.join(tmp, `slide-${i + 1}.png`) });
}
await browser.close();

// Voice-over. Windows SAPI is available on the demonstration machine.
const ps = [
  "Add-Type -AssemblyName System.Speech",
  "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer",
  '$s.SelectVoice("Microsoft Zira Desktop")',
  "$s.Rate = -1",
  "$s.Volume = 100",
  ...slides.map((s, i) => `$s.SetOutputToWaveFile("${path.join(tmp, `voice-${i + 1}.wav`).replace(/\\/g, "\\\\")}")\n$s.Speak("${s.narration.replace(/"/g, '`"')}")`),
  "$s.Dispose()",
].join("\r\n");
const psFile = path.join(tmp, "voice.ps1");
fs.writeFileSync(psFile, ps);
execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", psFile], { stdio: "inherit" });

const ffmpeg = "ffmpeg";
const list = [];
for (let i = 0; i < slides.length; i += 1) {
  const audio = path.join(tmp, `voice-${i + 1}.wav`);
  const dur = Number(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", audio]).toString().trim(),
  );
  const seconds = Math.max(5, (Number.isFinite(dur) ? dur : 8) + 0.9);
  const seg = path.join(tmp, `seg-${i + 1}.mp4`);
  execFileSync(
    ffmpeg,
    [
      "-y",
      "-loop", "1",
      "-i", path.join(tmp, `slide-${i + 1}.png`),
      "-i", audio,
      "-t", String(seconds),
      "-vf", `scale=1280:720,zoompan=z='min(zoom+0.0004,1.04)':d=${Math.round(seconds * 25)}:s=1280x720:fps=25,format=yuv420p`,
      "-c:v", "libx264", "-preset", "medium", "-crf", "21",
      "-c:a", "aac", "-b:a", "160k", "-shortest",
      "-movflags", "+faststart",
      seg,
    ],
    { stdio: "inherit" },
  );
  list.push(`file '${seg.replace(/\\/g, "/")}'`);
}
fs.writeFileSync(path.join(tmp, "list.txt"), list.join("\n"));
fs.mkdirSync(path.join(root, "public", "media"), { recursive: true });
execFileSync(
  ffmpeg,
  ["-y", "-f", "concat", "-safe", "0", "-i", path.join(tmp, "list.txt"), "-c", "copy", "-movflags", "+faststart", path.join(root, "public", "media", "ai4all-explainer.mp4")],
  { stdio: "inherit" },
);
execFileSync(ffmpeg, ["-y", "-i", path.join(tmp, "slide-1.png"), "-q:v", "3", path.join(root, "public", "media", "ai4all-explainer-poster.jpg")], { stdio: "inherit" });
console.log("video built", tmp);
