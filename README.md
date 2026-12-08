# 計概知識王（CS Quiz King）

結合「科技修仙風」與《計算機概論》課程題庫的 5 題快問快答競技網頁遊戲。玩家將踏入電子靈脈問道台，迎戰鎮宗大能「**資工宗老祖峰虛子**」，累積經驗值突破境界，並透過賽後觀念詳解複習核心計概知識。

---

## 核心特色

- **科技修仙排位對戰**：共 7 重修仙／計概融合境界（Lv.1 `Bit 鍊氣弟子` ～ Lv.7 `圖靈證道飛昇仙尊`），進度自動保存於 `localStorage`。
- **難度解鎖與戰敗掉段機制**：
  - **初學者**（Lv.1 開放，1x EXP，落敗 `-40 EXP`）
  - **資工系學生**（Lv.2 解鎖，1.5x EXP，落敗 `-80 EXP`）
  - **魔王級**（Lv.4 解鎖，2x EXP，落敗 `-120 EXP`）
  - 總經驗最低保底 `0 EXP`；若扣分低於當前境界門檻將觸發降級，已解鎖的高階難度亦會重新上鎖。
- **開局拍貼機鏡頭頭像**：開戰前支援瀏覽器相機即時倒數拍照（3 秒／5 秒切換、水平鏡像預覽、快門閃光與自動關閉鏡頭串流），亦可隨時改用預設頭像。
- **連對燃燒與連錯警示特效**：連續答對 2 題以上觸發靈火燃燒光暈；連續答錯或超時 2 題以上觸發赤紅心魔警戒邊框。
- **動態成長的 AI 對手**：資工宗老祖峰虛子的回答速度與精確度會隨玩家等級同步提高。
- **第 5 題分數加倍（Double ×2）與賽後詳解**：每題限時 10 秒並計算速度獎勵，賽後列出 5 題作答紀錄、課本章節標籤與完整計概觀念詳解。

---

## 題庫範圍

題庫依據全華出版《計算機概論－智慧網路與資安時代（第21版）》（趙坤茂、張雅惠、黃俊穎、黃寶萱 著）核心課程範圍編撰：

1. 計算機發展沿革、數位化資料表示與計算機基本組織
2. 作業系統運作流程、網路模型與內容傳遞網路（CDN）
3. 演算法效率分析、資料庫實體關係模式（ER）與正規化
4. 網路與系統安全：對稱／非對稱加密、雜湊函數（SHA）、數位簽章、AAA 框架、零信任架構、後量子密碼學
5. 新興科技應用：AI Agent、生成式 AI、機器學習、深度學習、自然語言處理、Web 3.0、區塊鏈、物聯網

---

## 本機安裝與執行

需要 **Node.js 20+**。

```bash
# 1. 安裝套件
npm install

# 2. 啟動開發伺服器（預設埠號 3000）
npm run dev

# 3. TypeScript 型別檢查
npm run lint

# 4. 打包正式版靜態檔案（輸出至 dist/）
npm run build
```

---

## 自訂老祖頭像

若想替換「資工宗老祖峰虛子」的頭像，開啟 [`src/data/ranks.ts`](src/data/ranks.ts) 並修改 `MASTER_AVATAR_SRC` 常數為自訂圖片路徑或 Base64 Data URI 即可。

---

## 部署至 GitHub Pages

本專案已內建 GitHub Actions 自動部署設定檔 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)，且 [`vite.config.ts`](vite.config.ts) 會自動依據倉庫名稱設定 `base` 路徑：

1. 將本專案推送至 GitHub 倉庫的 `main` 分支。
2. 前往 GitHub 倉庫 **Settings → Pages**，將 **Source** 設為 **GitHub Actions**。
3. 每次推送至 `main` 分支時，GitHub Actions 會自動執行 `npm run lint`、`npm run build` 並發布至 GitHub Pages。

> **注意**：瀏覽器攝影機拍照功能（`getUserMedia`）需在 `HTTPS`（GitHub Pages 預設支援）或 `localhost` 環境下運作。

---

## 專案目錄結構

```text
├── .github/workflows/deploy.yml  # GitHub Pages 自動建置與部署流程
├── index.html                    # HTML 入口與字型設定
├── package.json                  # 相依套件與指令腳本
├── vite.config.ts                # Vite 建置與 GitHub Pages base 設定
├── tsconfig.json                 # TypeScript 編譯設定
├── src/
│   ├── App.tsx                   # 遊戲主狀態機與頁面切換
│   ├── index.css                 # Tailwind CSS v4 與特效關鍵影格動畫
│   ├── main.tsx                  # React 掛載入口
│   ├── assets/images/            # 遊戲頭像與徽章圖檔
│   ├── components/               # 大廳、拍貼機、配對、對戰、結算與彈窗元件
│   ├── data/                     # 題庫（questions.ts）與段位/EXP 邏輯（ranks.ts）
│   ├── types/                    # TypeScript 型別定義
│   └── utils/                    # Web Audio 音效（sound.ts）與 localStorage 存取
├── LICENSE                       # Apache-2.0 授權條款
└── README.md                     # 專案說明文件
```

---

## 授權條款

本專案採用 [Apache-2.0 License](LICENSE) 授權。
