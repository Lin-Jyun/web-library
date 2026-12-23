# Web Library 個人網頁收藏圖書館

書籤圖書館＋ACG 影音漫讀專區＋學習站內容包＋訂閱追更與 Web Push 推播。Node.js 原生 http 伺服器＋NeDB，前端不用打包工具。

部署方式有三種：本機 `node server.js`、自己電腦上的 Docker、Render 免費方案。三種用的是同一份程式碼，差別只在環境變數。

## 👀 先看這裡：有些功能要符合條件才會出現

用訪客身分逛，或登入後還沒設定 AI 金鑰時，有些功能不會顯示。想看到全部功能，請照這張表操作：

| 想看的功能 | 需要的條件 |
|---|---|
| 書籤、3D 書架、搜尋、自習室、音樂、ACG 專區 | 訪客就能用；資料只留在目前分頁，關掉就消失 |
| 書架檢視（一本本書脊） | 色系要是橡木、胡桃木或白樺。訪客預設橡木；**新註冊的帳號預設是「極簡」**，要到個人選單「外觀與版面」切換 |
| 跨裝置同步、訂閱追更、公開書架、內容包、完整備份 | 註冊並登入 |
| AI 摘要、AI 解說 | 登入，再到個人選單「AI 摘要設定」填自己的 API key（Gemini、OpenAI、Claude 或 OpenCode Go） |
| **AI 館員桌寵** | 同上。設定好 AI 後會出現在畫面右下角；沒登入、沒有可用的 AI 或站長關閉時完全不載入 |
| 動畫播放來源 | 到 ACG 專區按「自訂動畫來源規則」→「從 KazumiRules 匯入」；ACG 導覽會帶著做一次 |
| 3D 動畫盒 | 登入並連結 Bangumi，而且 Bangumi「想看」清單裡有動畫 |
| Web Push 推播 | 登入、用 HTTPS 或 localhost 開啟、站台有開背景排程（`ENABLE_SCHEDULER=true`） |
| Docker 選單的操作 | 在自己電腦用 `node server.js` 開 8090；有設站長帳號時要用站長登入 |
| 本機 Ollama、預設包後台、整站桌寵開關 | 站長帳號（設定 `OWNER_USER`，Docker 用 `DOCKER_OWNER_USER`） |

不知道從哪裡開始的話，登入後會自動播放新手導覽，也可以從個人選單「新手導覽」重看；ACG 專區另有自己的「ACG 導覽」。

---

## ✨ 特色功能

### 🐾 AI 館員桌寵（8 位 Q 版 AI 娘）

設定好 AI 後，畫面右下角會出現一位 Q 版館員，**選用哪一家的模型，就由哪一位登場**：

| Claude 娘 | GPT 娘 | Gemini 娘 | 大肥魚（DeepSeek） |
|:---:|:---:|:---:|:---:|
| <img src="images/mascot/claude/idle.webp" width="120" alt="Claude 娘"> | <img src="images/mascot/gpt/idle.webp" width="120" alt="GPT 娘"> | <img src="images/mascot/gemini/idle.webp" width="120" alt="Gemini 娘"> | <img src="images/mascot/deepseek/idle.webp" width="120" alt="大肥魚"> |
| 溫雅嚴謹的知性優等生 | 俐落自信的全能大前輩 | 元氣滿點的星芒天才少女 | 輕鬆幽默的實力派館員 |

| 千問大小姐（Qwen） | 智譜娘（GLM） | 混元娘（Hunyuan） | MiniMax 娘 |
|:---:|:---:|:---:|:---:|
| <img src="images/mascot/qwen/idle.webp" width="120" alt="千問大小姐"> | <img src="images/mascot/glm/idle.webp" width="120" alt="智譜娘"> | <img src="images/mascot/hunyuan/idle.webp" width="120" alt="混元娘"> | <img src="images/mascot/minimax/idle.webp" width="120" alt="MiniMax 娘"> |
| 優雅熱心的勤奮大小姐 | 冷靜神祕的哥德圖書學者 | 沉穩溫暖的冬裝書生 | 活潑有鏡頭感的導演少女 |

- **書架問答**：點桌寵開對話窗，可以「問這一本」（閱覽檯上選中的書）或「問整個書架」，回答附上可點的書籤連結。只回答問題，不會改動資料；對話只留在目前分頁。
- **表情跟著狀態變**：待機（呼吸、眨眼）、聆聽、思考、說話、開心、困擾；產生 AI 摘要時也會同步反應。
- **待機彩蛋**：放著一陣子不動，每位會隨機播放自己的動畫，例如 Gemini 娘偷吃香蕉、智譜娘打瞌睡、混元娘抱企鵝。

  <img src="images/mascot/gemini/banana.webp" width="110" alt="Gemini 娘偷吃香蕉"> <img src="images/mascot/glm/sleep.webp" width="110" alt="智譜娘打瞌睡"> <img src="images/mascot/hunyuan/penguin.webp" width="110" alt="混元娘抱企鵝"> <img src="images/mascot/deepseek/eat.webp" width="110" alt="大肥魚偷吃白飯">
- **可以自己調整**：拖曳位置、五段大小、縮成小頭像、隱藏，也能切換「角色語氣／專業語氣」；站長可以整站關閉。
- **問答限制**：只回答書架、收藏、閱讀與學習相關的問題，拒絕有害內容，也不透露系統設定。

### 📚 圖書館主頁

- **書架檢視**：書籤變成書脊排在層板上，依分類分區，可用鍵盤挑書。點書會以 **3D 動畫抽出並翻開**，書頁上有封面、備註、操作按鈕、內容摘要與 AI 摘要；沒有 WebGL 或設定減少動態時改用 2D。卡片與清單檢視按書本按鈕也能打開同一個書頁。
- **閱覽檯**：選中書時顯示摘要；沒選書時「隨機推薦一本」，優先挑很久沒開或從沒打開過的書。
- **繼續閱讀**：最近開過的書籤、漫畫、小說、動畫，點了直接續看。
- **積讀書塔**：標記「稍後閱讀」的書疊成 3D 塔，依類型變成書本、BD／DVD 盒、筆記本或文件夾，點一本抽出、讀完就移出。
- **AI 摘要與 AI 解說**：文章整理成重點；動畫、漫畫、影片則解說作品內容。使用自己的 API key，加密後存在伺服器；私用 Docker 另可用本機 Ollama。
- **站內開啟與閱讀模式**：允許嵌入的網站直接在頁內開；不允許的改由伺服器抽出純文字閱讀。
- **主題書架**：自己建書架把書籤分組，一本可放多個書架，也可匯出成內容包。
- **公開書架**：選擇要公開的分類或單本，產生不可猜的唯讀連結，可隨時撤銷；筆記永遠不會公開。
- **整理工具**：搜尋、標籤篩選、排序、批次管理、`Ctrl+K` 全站搜尋、書籤匯入（瀏覽器書籤 HTML／本站 JSON，先預覽再匯入）。

### 🔔 訂閱追更與通知

- **訂閱資料夾＋新書到館**：訂閱網站（RSS／Atom 或網頁變動）、動畫、漫畫、小說，背景排程發現更新就放進時間軸與通知鈴鐺。
- **Web Push**：有新內容時跳出系統通知，支援電腦、Android，以及加到主畫面的 iPhone／iPad。
- **站務公告**：鈴鐺「站務」分頁顯示新功能與修正；自己架的站也會每小時讀一次官方公告，站長可在「訂閱資料夾與追更管理」視窗關閉。

### 🎬 ACG 專區

- **本日新番輪播與每週放送表**：資料來自 Bangumi，連不上時清楚標示並可重試。
- **動漫劇院**：從 KazumiRules 倉庫一鍵匯入來源規則（AGE、Girigirilove、7sefun 等）並可檢查更新。站內直接播放、彈幕（彈彈play、Bilibili）、觀看紀錄、集數依線路分頁；某個來源不能播時，可一鍵切到別的來源的同一集。
- **3D 動畫盒**：Bangumi「想看」的動畫依播出年份收進 BD／DVD 盒，點盒子會掀蓋。
- **條漫閱覽器**與**小說閱讀器**：小說可搜尋日本小說網站，或上傳 EPUB／TXT。漫畫和小說收藏放在 3D 立體書架，拖進右下角垃圾桶會化成粉末移除。
- **遊戲專區**：攻略 Wiki、工具與小遊戲，也能新增自己的卡片。
- **Bangumi 同步**：匯入或雙向同步追番狀態。
- **自訂來源規則**：動畫、漫畫、小說都能加自己的規則，也附上可複製給 AI 的規則產生指令。

### 🎓 學習站（`learn.html`）

- 內容包瀏覽器：站長提供的預設包（例如 W3Schools）、自己建的包、用分享碼或 JSON 匯入別人的包；站長有預設包管理後台。

### 🧰 其他

- **音樂庫**（頂部動態島）：搜尋歌曲、收藏、循環播放，換頁不中斷；長按展開迷你音控。
- **自習室**：番茄鐘＋白／粉紅／棕噪音，可縮成動態島旁的計時膠囊。
- **新手導覽**：主頁與 ACG 專區各一套，KazumiRules 那一步會帶你實際動手加來源。
- **篡改猴腳本**（`tampermonkey/web-library.user.js`）：任何網頁按 <kbd>Alt</kbd>+<kbd>B</kbd> 收藏、<kbd>Alt</kbd>+<kbd>N</kbd> 記事，沿用網站的登入。
- **Docker 選單**：在本機 8090 用網頁啟動、停止、重建容器，也能設定站長帳號與本機 AI。
- **匯出、備份與還原**：匯出／匯入書籤（JSON）；**完整帳號備份**包含個人資料與偏好、書籤、書架、紀錄、自訂規則、遊戲卡片、音樂庫、內容包與訂閱資料夾，可整份還原。備份不含密碼、登入憑證、AI key、Bangumi 令牌與推播裝置。

---

## 🎨 設計特色

### 外觀與互動

- **整站以「圖書館」為主題**：書籤是書脊、分類是目錄索引、統計是館藏告示牌、導覽列是木製檐板，ACG 專區入口是一道拱門。
- **四種色系 × 深淺色**：橡木（oak）、胡桃木（walnut）、白樺（birch）是書架風格，極簡（classic）是一般卡片風格；主頁區塊可以拖曳排序或隱藏。
- **3D 有意義地使用**：抽書開書、積讀書塔、動畫盒都對應實際操作，不只是裝飾。three.js 第一次用到才載入，分頁隱藏時暫停，離開時釋放資源。
- **換頁不中斷**：主頁與 ACG 專區之間不重新載入頁面，音樂和自習室計時會繼續。
- **動態島**：音樂、通知與自習室計時集中在頂部，會自動避開導覽列按鈕。
- **適應各種裝置**：375～1920px 都能用，可加到手機主畫面。
- **無障礙**：書架、書塔、動畫盒都能用鍵盤操作，並提供 2D 替代；尊重系統的「減少動態效果」設定。

### 技術設計

- **後端不用框架**：Node.js 原生 `http` 模組自己處理路由、靜態檔與安全標頭，正式執行只依賴三個套件。
- **前端不用打包工具**：原生 JavaScript 為主，學習站與遊戲專區使用 Vue 3（模板預先編譯）。
- **不依賴 CDN**：第三方程式固定版本放在 `js/vendor/`、`css/vendor/`。
- **同一份程式碼、三種部署**：本機、Docker、Render 只差在環境變數。
- **功能缺了也不影響其他部分**：沒有 AI 金鑰、Bangumi 斷線、沒有 WebGL 時，只停用或降級該功能。

---

## 🔒 安全設計

- 密碼以 `scrypt` 加鹽雜湊；登入 token 只存 SHA-512 雜湊、30 天有效，帳號 API 一律依 `X-WL-Token` 判斷身分。
- 使用者的 AI key 與 Bangumi 令牌以 AES-256-GCM 加密（主金鑰在環境變數 `AI_KEY_SECRET`），API 只回末四碼。
- 嚴格版 CSP（`script-src 'self'; style-src 'self'`）：不允許內嵌腳本、內嵌事件與內嵌樣式。
- 使用 OWASP ZAP 掃描，並依結果補上安全標頭。
- 對外請求一律經 `api/safe-fetch.js` 防 SSRF；Web Push 只接受白名單推播服務、內容端對端加密。
- 登入、註冊、忘記密碼有速率限制；「忘記密碼直接改新密碼」預設關閉。
- 靜態檔白名單：`data/`、`.env`、`api/`、`server.js` 無法下載。原始碼不含個人資料，站長帳號只從環境變數讀。

---

## 快速設定：`node scripts/setup-env.js`

用問答方式產生 `.env`：部署方式（node／Docker）、站長帳號、AI 摘要主金鑰（自動產生）、要不要用本地 AI（Ollama）、Web Push 金鑰（自動產生）、公開網址。已經有 `.env` 時不會覆蓋，除非你明確同意。全部都可以按 Enter 跳過，之後再改 `.env`。

## 站長帳號

設定 `OWNER_USER`（Docker 是 `DOCKER_OWNER_USER`）後，**用同名帳號註冊的人就是站長**，可以使用：

- 學習站的預設包後台
- 本地 AI（Ollama，只給站長）
- 網頁上的 Docker 管理（在本機開 8090 時，右上角「Docker」選單可啟動／重建容器、設定站長、開關本地 AI、改 Ollama 埠號）
- 「本站接收官方公告」開關（在「訂閱資料夾與追更管理」視窗裡）

不設也能正常使用，只是沒有站長功能（網頁使用者選單會顯示一行提示）。設好之後到網站註冊同名帳號即可。

## 用 node 在本機執行

```
npm install
node scripts/setup-env.js   # 選填；或複製 .env.example 成 .env 自己填
node server.js
```

預設網址 http://localhost:8090。資料存在 `data/`（第一次執行自動建立，不會進 git）。

## 用 Docker 在自己電腦部署（可用本地 AI）

1. `git clone` 這個倉庫，進入資料夾。
2. 執行 `node scripts/setup-env.js` 選 Docker；或複製 `.env.example` 成 `.env`，填：
   - `DOCKER_OWNER_USER=你的帳號名稱`
   - `AI_KEY_SECRET=`（產生方式見 `.env.example`）
   - 要用本地 AI：`AI_PROVIDERS=gemini,openai,claude,opencode-go,ollama`、`DOCKER_OLLAMA_BASE_URL=http://host.docker.internal:11434`
3. `docker compose up -d --build`，打開 http://localhost:8095，註冊和 `DOCKER_OWNER_USER` 同名的帳號。

Ollama 注意事項：

- Ollama 要允許容器連線：啟動 Ollama 前設環境變數 `OLLAMA_HOST=0.0.0.0`（Windows 在「系統環境變數」加上後重開 Ollama）。
- Ollama 不是跑在 11434 時：把 `DOCKER_OLLAMA_BASE_URL` 的埠號改掉後重建，或在 8090 的「Docker」選單用「Ollama 埠號」直接改。
- 資料存在 Docker volume `web-library-data`，刪容器不會不見；**不要執行 `docker compose down -v`**（會連資料一起刪）。
- Render 版不能用本地 AI（雲端連不到你的電腦）。

## 部署到 Render（免費方案）

1. Render 後台 → New → Blueprint，選這個倉庫，會讀取 `render.yaml`。
2. 在 Environment 填 `VAPID_PUBLIC_KEY`、`VAPID_PRIVATE_KEY`、`VAPID_SUBJECT`（用 `node scripts/gen-vapid.js` 產生）與 `PUBLIC_BASE_URL`（服務網址）。
3. `AI_KEY_SECRET` 由 Render 自動產生，不要改（改了之後使用者存的 AI key 會全部失效）。
4. `OWNER_USER` 可以不填。公開展示站建議留空：免費方案重啟會清空帳號，別人可能比你先註冊同名帳號拿到站長權限；真的要設，請用別人猜不到的名稱。

注意：免費方案每次部署或重啟都會清空 `data/`，帳號與書籤需要用網站的「完整帳號備份」手動還原。

## 官方公告

自己架的站會每小時讀一次這個倉庫的 `announcements.json`，顯示在通知鈴鐺「站務」（新功能、修正、需要更新等），新的一則會推播給站上有開推播的人；第一次啟動時的舊公告不會推播。不想收：站長在「訂閱資料夾與追更管理」視窗關掉「本站接收官方公告」，或在 `.env` 填 `UPSTREAM_ANNOUNCEMENTS_URL=off`。這個功能只會讀公告文字，不會把你站上的任何資料傳出去。

## 環境變數

完整說明見 `.env.example`。常用：`PORT`、`OWNER_USER`／`DOCKER_OWNER_USER`（站長帳號）、`ENABLE_SCHEDULER`（訂閱背景排程）、`AI_KEY_SECRET`／`AI_PROVIDERS`／`DOCKER_OLLAMA_BASE_URL`（AI 摘要）、`VAPID_*`（Web Push）、`PUBLIC_BASE_URL`（分享連結用的公開網址）、`UPSTREAM_ANNOUNCEMENTS_URL`（官方公告，填 off 關閉）。

## 健康檢查

`GET /api/health` → `{"ok":true}`（給 UptimeRobot 等監控用）。
