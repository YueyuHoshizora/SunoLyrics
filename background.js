const API = (id) => `https://studio-api.prod.suno.com/api/gen/${id}/aligned_lyrics/v2`;

async function getToken() {
  // Clerk 把 session JWT 放在 suno.com 的 __session cookie（可能是 __session_xxx 變體）
  const cookies = await chrome.cookies.getAll({ domain: "suno.com" });
  const c = cookies.find((c) => c.name === "__session") || cookies.find((c) => c.name.startsWith("__session"));
  return c?.value;
}

const pad = (n, w = 2) => String(n).padStart(w, "0");
function ts(sec) {
  const ms = Math.max(0, Math.round(sec * 1000));
  return `${pad(Math.floor(ms / 3600000))}:${pad(Math.floor(ms / 60000) % 60)}:${pad(Math.floor(ms / 1000) % 60)},${pad(ms % 1000, 3)}`;
}
const start = (o) => o.start_s ?? o.start ?? o.startTime;
const end = (o) => o.end_s ?? o.end ?? o.endTime;
const text = (o) => o.text ?? o.line ?? o.word ?? o.words_text ?? "";

// 找出回應中「帶有時間戳的物件陣列」，優先取行級資料
function findArrays(data) {
  const out = [];
  (function walk(v, key) {
    if (Array.isArray(v)) {
      if (v.length && typeof v[0] === "object" && start(v[0]) != null) out.push({ key, arr: v });
      else v.forEach((x) => walk(x, key));
    } else if (v && typeof v === "object") for (const k in v) walk(v[k], k);
  })(data, "");
  return out;
}

function toLines(data) {
  const arrays = findArrays(data);
  if (!arrays.length) throw new Error("API 回應中找不到時間軸資料");
  const lineArr = arrays.find((a) => !/word/i.test(a.key) && a.arr.some((o) => typeof text(o) === "string" && text(o).trim().includes(" ")));
  if (lineArr) return lineArr.arr.map((o) => ({ s: start(o), e: end(o), t: String(text(o)).trim() }));
  // 只有逐字資料：依換行 / 段落標記組成行
  const words = arrays[0].arr;
  const lines = [];
  let cur = null;
  for (const w of words) {
    const raw = String(text(w));
    if (!cur) cur = { s: start(w), e: end(w), t: "" };
    cur.t += raw;
    cur.e = end(w);
    if (/\n/.test(raw)) { lines.push(cur); cur = null; }
  }
  if (cur) lines.push(cur);
  return lines.map((l) => ({ ...l, t: l.t.replace(/\s+/g, " ").trim() }));
}

function toSrt(lines) {
  return lines
    .filter((l) => l.t && !/^\[.*\]$/.test(l.t)) // 去掉 [Verse] 這類段落標記
    .map((l, i) => `${i + 1}\n${ts(l.s)} --> ${ts(l.e)}\n${l.t}\n`)
    .join("\n");
}

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg.type !== "download") return;
  (async () => {
    const token = await getToken();
    if (!token) throw new Error("找不到登入 token，請先登入 Suno");
    const res = await fetch(API(msg.songId), { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error(`API 錯誤 ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const data = await res.json();
    const srt = toSrt(toLines(data));
    if (!srt) throw new Error("歌詞為空");
    const name = (msg.title || msg.songId).replace(/[\\/:*?"<>|]/g, "_");
    await chrome.downloads.download({
      url: "data:application/x-subrip;charset=utf-8," + encodeURIComponent(srt),
      filename: `${name}.srt`,
    });
    return { ok: true };
  })().then(reply, (e) => reply({ ok: false, error: e.message }));
  return true;
});
