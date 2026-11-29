(() => {
  const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
  const btn = document.createElement("button");
  btn.textContent = "下載歌詞";
  Object.assign(btn.style, {
    position: "fixed", top: "12px", right: "12px", zIndex: 2147483647,
    padding: "8px 14px", borderRadius: "8px", border: "none", cursor: "pointer",
    background: "#fff", color: "#000", fontWeight: "600", boxShadow: "0 2px 8px rgba(0,0,0,.3)",
  });

  const songId = () => location.pathname.match(/\/song\/([^/?#]+)/)?.[1]?.match(UUID)?.[0];
  const sync = () => (btn.style.display = songId() ? "block" : "none");

  btn.addEventListener("click", async () => {
    const id = songId();
    if (!id) return alert("目前頁面不是歌曲頁");
    btn.disabled = true;
    btn.textContent = "下載中…";
    try {
      // document.title 格式為「歌名 by 作者 | Suno」，只保留歌名（以最後一個 " by " 切分）
      const title = document.title.replace(/\s*[|\-–]\s*Suno.*$/i, "").replace(/^(.*)\s+by\s+.*$/i, "$1").trim();
      const r = await chrome.runtime.sendMessage({ type: "download", songId: id, title });
      if (!r?.ok) alert("下載失敗：" + (r?.error || "未知錯誤"));
    } finally {
      btn.disabled = false;
      btn.textContent = "下載歌詞";
    }
  });

  document.documentElement.appendChild(btn);
  sync();
  // Suno 是 SPA，網址變化不會重載頁面
  setInterval(sync, 1000);
})();
