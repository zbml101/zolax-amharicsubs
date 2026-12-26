const p = (n, l = 2) => String(n).padStart(l, "0");
export const DEF_STYLE = {y: 85, size: 100, font: "Noto Sans Ethiopic", hl: "#ffd23f", base: "#ffffff", bg: true, ratio: "original", fit: "crop", focus: 50};
export const RATIOS = {"9:16": 9 / 16, "16:9": 16 / 9, "1:1": 1, "4:5": 4 / 5};
export const split = (t) => t.trim().split(/\s+/).filter(Boolean);
// Word timings of a line. Uses the recognised timings when the words still match the text,
// otherwise spreads the words over the line by length.
export function wordsOf(c) {
  const toks = split(c.text);
  if (c.words && c.words.length === toks.length) return c.words.map((w, i) => ({...w, text: toks[i]}));
  const total = toks.reduce((a, t) => a + t.length + 1, 0) || 1; let t0 = c.start;
  return toks.map((t) => { const s = t0; t0 += (c.end - c.start) * (t.length + 1) / total; return {start: s, end: t0, text: t}; });
}
const hms = (s, sep) => { const ms = Math.max(0, Math.round(s * 1000));
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}${sep}${p(ms % 1000, 3)}`; };
const ass = (s) => { const cs = Math.max(0, Math.round(s * 100));
  return `${Math.floor(cs / 360000)}:${p(Math.floor(cs / 6000) % 60)}:${p(Math.floor(cs / 100) % 60)}.${p(cs % 100)}`; };
const assColor = (h) => { const m = h.replace("#", ""); return `&H00${m.slice(4, 6)}${m.slice(2, 4)}${m.slice(0, 2)}`.toUpperCase(); };
const Y = (c, st) => c.y ?? st.y;
// SRT has no exact positioning or colours: top / middle / bottom tags only.
export const toSrt = (c, st) => c.map((x, i) => { const y = Y(x, st), tag = y < 33 ? "{\\an8}" : y < 66 ? "{\\an5}" : "";
  return `${i + 1}\n${hms(x.start, ",")} --> ${hms(x.end, ",")}\n${tag}${x.text}\n`; }).join("\n");
export const toVtt = (c, st) => "WEBVTT\n\n" + c.map((x) => `${hms(x.start, ".")} --> ${hms(x.end, ".")} line:${Y(x, st)}% position:50% align:center\n${x.text}\n`).join("\n");
// ASS: karaoke word colours ({\k}), exact position, font, optional dark box.
const karaoke = (x) => { const ws = wordsOf(x); if (!ws.length) return x.text;
  let t = `{\\k${Math.round((ws[0].start - x.start) * 100)}}`;
  ws.forEach((w, i) => { const d = Math.max(0, Math.round(((ws[i + 1] ? ws[i + 1].start : w.end) - w.start) * 100)); t += `{\\k${d}}${w.text}${i < ws.length - 1 ? " " : ""}`; });
  return t; };
export const toAss = (c, st, vr) => { const r = RATIOS[st.ratio] ?? (vr || 16 / 9);
  const [w, h] = r >= 1 ? [1920, Math.round(1920 / r)] : [Math.round(1920 * r), 1920];
  const fs = Math.round((w >= h ? h * 0.056 : w * 0.068) * st.size / 100), m = Math.round(w * 0.05);
  return `[Script Info]
ScriptType: v4.00+
PlayResX: ${w}
PlayResY: ${h}

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,${st.font},${fs},${assColor(st.hl)},${assColor(st.base)},${st.bg ? "&H80000000" : "&H00000000"},&H80000000,1,0,0,0,100,100,0,0,${st.bg ? 3 : 1},${st.bg ? 10 : 3},1,5,${m},${m},60,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
` + c.map((x) => `Dialogue: 0,${ass(x.start)},${ass(x.end)},Default,,0,0,0,,{\\an5\\pos(${Math.round(w / 2)},${Math.round(Y(x, st) * h / 100)})}${karaoke(x)}`).join("\n") + "\n"; };
export const toTxt = (c) => c.map((x) => x.text).join("\n");
// Saves a file. In the Android app (Capacitor) it writes the file and opens the Share/Save sheet.
export async function saveBlob(name, blob) {
  name = name.replace(/[\\/:*?"<>|]/g, "_");
  if (window.Capacitor?.isNativePlatform?.()) {
    const [{Filesystem, Directory}, {Share}] = await Promise.all([import("@capacitor/filesystem"), import("@capacitor/share")]);
    const b64 = (b) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result.split(",")[1]); r.readAsDataURL(b); });
    const step = 3 * 1024 * 1024;   // multiple of 3 so the base64 pieces join cleanly
    try { await Filesystem.deleteFile({path: name, directory: Directory.Cache}); } catch {}
    for (let o = 0; o < blob.size; o += step) {
      const data = await b64(blob.slice(o, o + step));
      if (o === 0) await Filesystem.writeFile({path: name, data, directory: Directory.Cache}); else await Filesystem.appendFile({path: name, data, directory: Directory.Cache});
    }
    const {uri} = await Filesystem.getUri({path: name, directory: Directory.Cache});
    await Share.share({title: name, url: uri, dialogTitle: "Save or share"});
    return;
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export const download = (name, text, type) => saveBlob(name, new Blob(["\ufeff" + text], {type: type + ";charset=utf-8"}));
export const downloadBlob = (name, blob) => saveBlob(name, blob);
