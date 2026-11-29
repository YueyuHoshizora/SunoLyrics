# SunoLyrics

在 [Suno](https://suno.com) 歌曲頁面右上角加入「下載歌詞」按鈕，透過 Suno 的 `aligned_lyrics/v2` API 取得對時歌詞並下載為 SRT 字幕檔的 Chrome 擴充元件。

## 安裝

1. 下載本專案：
   ```bash
   git clone https://github.com/YueyuHoshizora/SunoLyrics.git
   ```
   或在 GitHub 頁面點選「Code → Download ZIP」並解壓縮。
2. 在 Chrome 網址列輸入 `chrome://extensions` 開啟擴充功能頁面。
3. 開啟右上角的「開發人員模式」。
4. 點選「載入未封裝項目」，選擇本專案資料夾（含 `manifest.json` 的那一層）。
5. 安裝完成後，擴充元件會自動取得 Suno 網域權限，不需額外授權。

## 使用方式

1. 先在 Chrome 中登入 Suno（API 需要登入狀態）。
2. 開啟任一歌曲頁面，例如 `https://suno.com/song/{songId}` 或分享短網址 `https://suno.com/s/...`。
3. 點選畫面右上角的「下載歌詞」按鈕，即會下載 `歌名.srt`。

## 更新

拉取最新程式碼後，到 `chrome://extensions` 點選本擴充元件的重新載入按鈕，再重新整理 Suno 頁面。

## 注意事項

- 按鈕只會在 `/song/{songId}` 頁面顯示。
- 若出現「找不到登入 token」，請確認已登入 Suno 後重新整理頁面。
- `[Verse]`、`[Chorus]` 等段落標記不會寫入 SRT。
