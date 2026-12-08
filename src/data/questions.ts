import type { DifficultyId, QuestionItem } from '../types/game';

/**
 * 題庫參考全華出版《計算機概論－智慧網路與資安時代（第21版）》
 * 作者：趙坤茂、張雅惠、黃俊穎、黃寶萱
 */
export const QUESTION_BANK: QuestionItem[] = [
  // =========================================================
  // 1. 計算機發展沿革、數位化資料表示與計算機基本組織 (7 題)
  // =========================================================
  {
    id: 'org-1',
    difficulty: 'beginner',
    chapterTag: '第1篇｜計算機發展沿革與基本架構',
    topicGroup: '計算機組織與數位表示',
    question: '現代通用電子計算機普遍採用的「內儲程式（Stored-Program）」概念，由哪一位學者提出並成為現代電腦架構基礎？',
    options: ['馮紐曼（John von Neumann）', '查爾斯・巴貝奇（Charles Babbage）', '高德納（Donald Knuth）', '提姆・柏內茲-李（Tim Berners-Lee）'],
    correctIndex: 0,
    explanation: '馮紐曼架構（Von Neumann Architecture）的核心精神是將「程式指令」與「資料」共同存放在主記憶體中，由控制單元依序讀取並交由算術邏輯單元執行，至今仍是現代電腦的主流設計。',
  },
  {
    id: 'org-2',
    difficulty: 'beginner',
    chapterTag: '第1篇｜數位化資料表示法',
    topicGroup: '計算機組織與數位表示',
    question: '將十進位整數 45 轉換為八位元無號二進位數（8-bit Binary），結果應為下列何者？',
    options: ['00101101', '00101110', '00110101', '00101011'],
    correctIndex: 0,
    explanation: '45 = 32 + 8 + 4 + 1 = 2⁵ + 2³ + 2² + 2⁰，因此對應的 8 位元二進位表示為 00101101。檢驗：32 + 8 + 4 + 1 = 45。',
  },
  {
    id: 'org-3',
    difficulty: 'beginner',
    chapterTag: '第1篇｜數位化資料表示法',
    topicGroup: '計算機組織與數位表示',
    question: '在電腦中表示中文字與全球各國文字符號，解決不同語系編碼不相容問題的國際標準編碼是？',
    options: ['Unicode（統一碼）', 'ASCII', 'EBCDIC', 'Gray Code（格雷碼）'],
    correctIndex: 0,
    explanation: '傳統 ASCII 僅能表示 128 個英文與控制字元；Unicode 涵蓋全球多數語言與符號，常見實作格式為 UTF-8 與 UTF-16，是目前網頁與作業系統的共通文字編碼標準。',
  },
  {
    id: 'org-4',
    difficulty: 'student',
    chapterTag: '第1篇｜計算機基本組織與 CPU',
    topicGroup: '計算機組織與數位表示',
    question: 'CPU 執行一個指令的標準「指令週期（Instruction Cycle）」順序為何？',
    options: [
      '擷取（Fetch）→ 解碼（Decode）→ 執行（Execute）',
      '解碼（Decode）→ 擷取（Fetch）→ 寫回（Write-back）',
      '執行（Execute）→ 快取（Cache）→ 解碼（Decode）',
      '排程（Schedule）→ 擷取（Fetch）→ 中斷（Interrupt）',
    ],
    correctIndex: 0,
    explanation: '控制單元先從記憶體擷取（Fetch）指令放入指令暫存器（IR），再進行解碼（Decode）判讀操作碼與運算元，最後交由 ALU 或相關單元執行（Execute）並更新結果。',
  },
  {
    id: 'org-5',
    difficulty: 'student',
    chapterTag: '第1篇｜數字系統與負數表示',
    topicGroup: '計算機組織與數位表示',
    question: '現代電腦系統普遍採用「2 的補數（2’s Complement）」來表示有號整數，其最主要的優點為何？',
    options: [
      '零的表示唯一，且減法可直接轉為加法器運算',
      '可以表示無限大的浮點數精確度',
      '能直接壓縮圖片與音訊檔案大小',
      '不需要進行任何位元進位檢查',
    ],
    correctIndex: 0,
    explanation: '相較於符號大小表示法與 1 的補數會出現 +0 與 -0 兩種表示，2 的補數只有唯一的 0，且 A - B 可透過 A + (-B) 使用同一套加法電路完成，大幅簡化硬體設計。',
  },
  {
    id: 'org-6',
    difficulty: 'boss',
    chapterTag: '第1篇｜記憶體階層與儲存系統',
    topicGroup: '計算機組織與數位表示',
    question: '關於記憶體階層（Memory Hierarchy）中各元件的特性比較，下列敘述何者「錯誤」？',
    options: [
      'DRAM 採用正反器電路構成，因此存取速度比 SRAM 快且無需充電更新',
      '暫存器（Register）位於 CPU 內部，存取速度最快但容量最小',
      '快取記憶體（Cache）利用空間與時間區域性原理提升 CPU 命中率',
      '固態硬碟（SSD）屬於非揮發性記憶體，斷電後資料仍可保存',
    ],
    correctIndex: 0,
    explanation: '恰好相反！SRAM（靜態隨機存取記憶體）使用正反器構成，速度較快、不需定期充電更新，常用於 CPU 快取（L1/L2/L3 Cache）；主記憶體常用 DRAM，須靠電容週期性充電更新（Refresh）。',
  },
  {
    id: 'org-7',
    difficulty: 'boss',
    chapterTag: '第1篇｜邏輯閘與數位電路',
    topicGroup: '計算機組織與數位表示',
    question: '在布林代數與數位邏輯中，一個「半加器（Half Adder）」用以計算兩個單一位元相加時，其「和（Sum）」與「進位（Carry）」分別對應哪兩個邏輯閘？',
    options: [
      'Sum 使用 XOR 閘，Carry 使用 AND 閘',
      'Sum 使用 OR 閘，Carry 使用 NAND 閘',
      'Sum 使用 XNOR 閘，Carry 使用 OR 閘',
      'Sum 使用 AND 閘，Carry 使用 XOR 閘',
    ],
    correctIndex: 0,
    explanation: '兩位元 A 與 B 相加：0+0=00、0+1=01、1+0=01、1+1=10。可見 Sum 僅在 A≠B 時為 1（即 XOR），Carry 僅在 A=1 且 B=1 時為 1（即 AND）。',
  },

  // =========================================================
  // 2. 作業系統運作流程、網路模型與內容傳遞網路（CDN） (7 題)
  // =========================================================
  {
    id: 'osnet-1',
    difficulty: 'beginner',
    chapterTag: '第2篇｜作業系統核心功能',
    topicGroup: '作業系統、網路與 CDN',
    question: '在現代多工作業系統中，當系統實體記憶體（RAM）不足時，會借用硬碟或 SSD 空間作為延伸記憶體，這項技術稱為？',
    options: ['虛擬記憶體（Virtual Memory）', '唯讀記憶體（ROM）', '直接記憶體存取（DMA）', '快閃緩衝（Spooling）'],
    correctIndex: 0,
    explanation: '虛擬記憶體透過分頁（Paging）機制將邏輯位址映射到實體記憶體與輔助儲存裝置上的置換空間，讓大型程式能在有限 RAM 環境下順暢執行並隔離各行程位址空間。',
  },
  {
    id: 'osnet-2',
    difficulty: 'beginner',
    chapterTag: '第3篇｜網際網路協定與應用',
    topicGroup: '作業系統、網路與 CDN',
    question: '當我們在瀏覽器輸入網址例如「www.example.com」時，負責將網域名稱解析為對應 IP 位址的網路服務是？',
    options: ['DNS（Domain Name System）', 'DHCP（Dynamic Host Configuration Protocol）', 'ARP（Address Resolution Protocol）', 'ICMP（Internet Control Message Protocol）'],
    correctIndex: 0,
    explanation: 'DNS 如同網際網路的電話簿，將人類容易記憶的網域名稱轉換成路由器傳遞封包所需的 IPv4 或 IPv6 位址；DHCP 則負責動態指派 IP 位址。',
  },
  {
    id: 'osnet-3',
    difficulty: 'beginner',
    chapterTag: '第3篇｜內容傳遞網路（CDN）',
    topicGroup: '作業系統、網路與 CDN',
    question: '大型影音平台與網站常導入「內容傳遞網路（CDN, Content Delivery Network）」，其最主要的目的為何？',
    options: [
      '透過分散於各地的邊緣節點快取內容，降低使用者連線延遲並分擔來源伺服器負載',
      '將所有資料強制轉換為單機離線壓縮檔',
      '取代作業系統核心的 CPU 排程演算法',
      '用來自動撰寫網頁前端的 HTML 與 CSS 程式碼',
    ],
    correctIndex: 0,
    explanation: 'CDN 在全球各地部署邊緣伺服器（Edge Server），讓使用者從距離最近的節點取得靜態資源或串流媒體，不僅大幅縮短往返延遲（Latency），也能減少源站頻寬壓力並提升抗 DDoS 韌性。',
  },
  {
    id: 'osnet-4',
    difficulty: 'student',
    chapterTag: '第2篇｜作業系統行程與 CPU 排程',
    topicGroup: '作業系統、網路與 CDN',
    question: '關於「行程（Process）」與「執行緒（Thread）」的差異，下列何者敘述正確？',
    options: [
      '同一行程內的多個執行緒共享該行程的記憶體位址空間與開啟檔案資源',
      '每個執行緒都擁有完全獨立的實體記憶體空間，彼此無法共享全域變數',
      '執行緒的建立與內容切換（Context Switch）成本高於行程',
      '一個行程只能包含單一執行緒，無法支援多核心平行運算',
    ],
    correctIndex: 0,
    explanation: '行程是作業系統分配資源的基本單位，各自擁有獨立位址空間；執行緒則是 CPU 排程的基本單位，同行程內的執行緒共享程式碼區、資料區與系統資源，因此切換開銷遠低於行程。',
  },
  {
    id: 'osnet-5',
    difficulty: 'student',
    chapterTag: '第3篇｜OSI 七層與 TCP/IP 模型',
    topicGroup: '作業系統、網路與 CDN',
    question: '在 OSI 七層網路參考模型中，負責決定封包在跨網路之間的最佳「路徑選擇（Routing）」與「邏輯位址定址（如 IP）」的是哪一層？',
    options: ['網路層（Network Layer，第 3 層）', '資料連結層（Data Link Layer，第 2 層）', '傳輸層（Transport Layer，第 4 層）', '應用層（Application Layer，第 7 層）'],
    correctIndex: 0,
    explanation: '網路層（第 3 層）處理 IP 定址與路由器路徑選擇；第 2 層資料連結層處理 MAC 位址與訊框（Frame）；第 4 層傳輸層（TCP/UDP）則負責端對端連線與埠號（Port）控管。',
  },
  {
    id: 'osnet-6',
    difficulty: 'boss',
    chapterTag: '第2篇｜作業系統死結與同步',
    topicGroup: '作業系統、網路與 CDN',
    question: '作業系統中產生「死結（Deadlock）」必須同時滿足四個必要條件，下列何者「不屬於」這四個條件之一？',
    options: [
      '優先權搶佔（Preemptive Priority）',
      '互斥（Mutual Exclusion）',
      '持有並等待（Hold and Wait）',
      '循環等待（Circular Wait）',
    ],
    correctIndex: 0,
    explanation: '死結四個必要條件為：互斥（Mutual Exclusion）、持有並等待（Hold and Wait）、不可搶佔（No Preemption）與循環等待（Circular Wait）。「可搶佔」反而能打破死結條件！',
  },
  {
    id: 'osnet-7',
    difficulty: 'boss',
    chapterTag: '第3篇｜傳輸層協定比較',
    topicGroup: '作業系統、網路與 CDN',
    question: '即時視訊通話或線上競技遊戲常優先採用 UDP 而非 TCP 作為傳輸層協定，最關鍵的原因為何？',
    options: [
      'UDP 無須三向交握且不強制重傳遺失封包，可避免隊頭阻塞造成即時畫面延遲暴增',
      'UDP 內建 AES-256 端對端加密，TCP 則無法加密',
      'UDP 保證所有封包 100% 依序到達且絕不遺失',
      'UDP 封包標頭長度為 64 Bytes，比 TCP 更能攜帶路由資訊',
    ],
    correctIndex: 0,
    explanation: 'TCP 透過三向交握、流量控制與遺失重傳確保資料正確性，但重傳等待會導致即時串流卡頓；UDP 標頭僅 8 Bytes、無連線狀態，能以最低延遲持續送出最新影像與座標資料。',
  },

  // =========================================================
  // 3. 演算法效率分析、資料庫實體關係模式（ER）與正規化 (6 題)
  // =========================================================
  {
    id: 'algodb-1',
    difficulty: 'beginner',
    chapterTag: '第4篇｜演算法與資料結構',
    topicGroup: '演算法與資料庫設計',
    question: '「堆疊（Stack）」是一種常用於函式呼叫與括號配對檢查的資料結構，它的資料進出原則為何？',
    options: ['後進先出（LIFO）', '先進先出（FIFO）', '隨機存取（Random Access）', '優先權高者先出（Priority Queue）'],
    correctIndex: 0,
    explanation: '堆疊遵循「後進先出（Last-In, First-Out, LIFO）」原則，最後壓入（Push）的元素會最先被彈出（Pop）；而佇列（Queue）才是先進先出（FIFO）。',
  },
  {
    id: 'algodb-2',
    difficulty: 'beginner',
    chapterTag: '第4篇｜資料庫實體關係模式（ER Model）',
    topicGroup: '演算法與資料庫設計',
    question: '在繪製資料庫「實體關係圖（ER Diagram）」時，用來表示「實體（Entity）」與「屬性（Attribute）」的標準圖形通常分別為？',
    options: [
      '長方形代表實體，橢圓形代表屬性',
      '菱形代表實體，三角形代表屬性',
      '圓形代表實體，虛線代表屬性',
      '平行四邊形代表實體，正方形代表屬性',
    ],
    correctIndex: 0,
    explanation: '在 Chen 氏 ER 圖標準符號中：長方形（Rectangle）表示實體、橢圓形（Oval）表示屬性、菱形（Diamond）表示實體之間的關係（Relationship）。',
  },
  {
    id: 'algodb-3',
    difficulty: 'student',
    chapterTag: '第4篇｜演算法時間複雜度分析',
    topicGroup: '演算法與資料庫設計',
    question: '在一組已經「由小到大排序完成」且長度為 n 的陣列中，使用「二元搜尋法（Binary Search）」尋找目標值，其最壞情況時間複雜度為何？',
    options: ['O(log n)', 'O(n)', 'O(n log n)', 'O(1)'],
    correctIndex: 0,
    explanation: '二元搜尋法每次皆取中間元素比對，並將搜尋範圍縮減為原本的一半，最多需要 log₂n 次比對即可確認結果，故最壞時間複雜度為 O(log n)。',
  },
  {
    id: 'algodb-4',
    difficulty: 'student',
    chapterTag: '第4篇｜關聯式資料庫與正規化',
    topicGroup: '演算法與資料庫設計',
    question: '進行關聯式資料庫正規化（Normalization）時，從第一正規化（1NF）推進到第三正規化（3NF）的主要目的為何？',
    options: [
      '消除資料重複儲存，並避免新增、修改與刪除時發生資料異常（Anomalies）',
      '讓單一欄位可以同時塞入多個逗號分隔的清單值',
      '取消所有主鍵（Primary Key）與外來鍵（Foreign Key）限制',
      '強制將關聯式資料表轉成純文字 JSON 檔案',
    ],
    correctIndex: 0,
    explanation: '正規化透過分解資料表與明確定義相依性，減少資料冗餘（Redundancy），並防止插入異常、更新異常與刪除異常，維持資料一致性與完整性。',
  },
  {
    id: 'algodb-5',
    difficulty: 'boss',
    chapterTag: '第4篇｜資料庫正規化級別判斷',
    topicGroup: '演算法與資料庫設計',
    question: '某資料表已滿足第二正規化（2NF），但非主鍵欄位「部門名稱」相依於另一個非主鍵欄位「部門編號」，而非直接相依於主鍵「員工編號」。此時應進行哪一階正規化來消除這種「遞移相依」？',
    options: [
      '第三正規化（3NF）',
      '第一正規化（1NF）',
      '第零正規化（0NF）',
      '反正規化（Denormalization）',
    ],
    correctIndex: 0,
    explanation: '1NF 要求欄位具原子性；2NF 消除非主鍵對複合主鍵的部分功能相依；3NF 則進一步消除非主鍵欄位之間的「遞移功能相依（Transitive Dependency）」。',
  },
  {
    id: 'algodb-6',
    difficulty: 'boss',
    chapterTag: '第4篇｜演算法漸近符號與排序比較',
    topicGroup: '演算法與資料庫設計',
    question: '下列常見時間複雜度函數中，當資料規模 n 趨近無窮大時，執行時間成長率「由慢到快（效能由佳到差）」的正確排序為何？',
    options: [
      'O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ)',
      'O(1) < O(n) < O(log n) < O(n²) < O(n log n) < O(2ⁿ)',
      'O(log n) < O(1) < O(n) < O(n log n) < O(2ⁿ) < O(n²)',
      'O(1) < O(log n) < O(n log n) < O(n) < O(n²) < O(2ⁿ)',
    ],
    correctIndex: 0,
    explanation: '隨著 n 增大，常數 O(1) 最快，其次為對數 O(log n)、線性 O(n)、線性對數 O(n log n，如合併排序)、平方 O(n²，如氣泡排序)，指數時間 O(2ⁿ) 成長最劇烈。',
  },

  // =========================================================
  // 4. 網路與系統安全：加解密、雜湊、數位簽章、AAA、零信任、後量子 (6 題)
  // =========================================================
  {
    id: 'sec-1',
    difficulty: 'beginner',
    chapterTag: '第5篇｜資訊安全與 AAA 框架',
    topicGroup: '資訊安全與現代密碼學',
    question: '資訊安全中常見的「AAA 安全框架」用來控管使用者存取資源的完整流程，請問 AAA 分別代表哪三個英文名詞？',
    options: [
      'Authentication（驗證）、Authorization（授權）、Accounting（記錄／稽核）',
      'Algorithm（演算法）、Access（存取）、Antivirus（防毒）',
      'Attack（攻擊）、Alert（警報）、Archive（封存）',
      'Anonymous（匿名）、Async（非同步）、API（介面）',
    ],
    correctIndex: 0,
    explanation: 'AAA 框架依序確認：「你是誰（Authentication 驗證身分）」、「你能做什麼（Authorization 授權權限）」，以及「你做了什麼（Accounting 記錄資源使用與操作軌跡以利稽核）」。',
  },
  {
    id: 'sec-2',
    difficulty: 'beginner',
    chapterTag: '第5篇｜密碼學基礎分類',
    topicGroup: '資訊安全與現代密碼學',
    question: '關於「對稱式加密（Symmetric Encryption，如 AES）」與「非對稱式加密（Asymmetric Encryption，如 RSA）」的比較，下列何者正確？',
    options: [
      '對稱式加密使用同一把金鑰進行加解密，運算速度通常遠快於非對稱式加密',
      '對稱式加密使用公鑰加密、私鑰解密，因此金鑰數量較多',
      '非對稱式加密無法用於金鑰交換或數位簽章',
      'AES 是典型的非對稱式公開金鑰演算法',
    ],
    correctIndex: 0,
    explanation: '對稱式加密（AES、ChaCha20）加解密皆用同一把秘密金鑰，適合大量資料高速加密；非對稱式加密（RSA、ECC）則成對使用公鑰與私鑰，解決金鑰配送難題但運算較慢。',
  },
  {
    id: 'sec-3',
    difficulty: 'student',
    chapterTag: '第5篇｜雜湊函數（SHA）與資料完整性',
    topicGroup: '資訊安全與現代密碼學',
    question: '密碼學中的單向雜湊函數（如 SHA-256）具有「雪崩效應」與「不可逆性」，在實務上最適合用來達成下列哪一項資安目標？',
    options: [
      '驗證檔案是否遭到竄改（完整性檢查）與安全儲存使用者密碼摘要',
      '將影片檔案無損壓縮後再完整還原播放',
      '在瀏覽器與伺服器之間取代 DNS 解析網域',
      '當忘記原始資料時，直接透過雜湊值反推回原文',
    ],
    correctIndex: 0,
    explanation: '雜湊函數（Hash Function）將任意長度輸入映射為固定長度摘要（SHA-256 固定為 256 bits），具備不可逆性與抗碰撞性，輸入改動 1 個位元輸出即劇烈變化，適合驗證資料完整性與加鹽保存密碼摘要。',
  },
  {
    id: 'sec-4',
    difficulty: 'student',
    chapterTag: '第5篇｜數位簽章運作機制',
    topicGroup: '資訊安全與現代密碼學',
    question: '傳送方小華想要對一份電子合約製作「數位簽章（Digital Signature）」，以確保不可否認性與真實性，他應該使用哪一把金鑰來簽署訊息摘要？',
    options: [
      '小華自己的私鑰（Private Key）',
      '小華自己的公鑰（Public Key）',
      '接收方的私鑰（Private Key）',
      '由公開網站下載的對稱式共用金鑰',
    ],
    correctIndex: 0,
    explanation: '製作數位簽章時，傳送方先以雜湊函數計算原文摘要，再用「自己的私鑰」加密該摘要形成簽章；接收方則使用「傳送方的公鑰」解密比對摘要，藉此驗證來源真實性並達成不可否認性。',
  },
  {
    id: 'sec-5',
    difficulty: 'boss',
    chapterTag: '第5篇｜零信任架構（Zero Trust）',
    topicGroup: '資訊安全與現代密碼學',
    question: '面對混合辦公與雲端微服務環境，「零信任架構（Zero Trust Architecture）」徹底取代了傳統防火牆的邊界防禦思維，其核心原則為？',
    options: [
      '「永不信任，永遠驗證（Never Trust, Always Verify）」，每次存取皆須依身分、裝置狀態與最小權限動態驗證',
      '只要使用者位於公司內部區域網路（Intranet），即可無條件存取所有內網伺服器',
      '只驗證一次登入帳號密碼後，永久信任該裝置不再重新評估風險',
      '全面關閉所有加密連線，改以明文監控封包內容',
    ],
    correctIndex: 0,
    explanation: '零信任假設內網與外網皆可能存在威脅，取消「內網即安全」的預設信任，針對每一次資源請求持續執行多因子身分認證、裝置合規檢查、微分段隔離與最小權限授權。',
  },
  {
    id: 'sec-6',
    difficulty: 'boss',
    chapterTag: '第5篇｜後量子密碼學（PQC）',
    topicGroup: '資訊安全與現代密碼學',
    question: '隨著大型量子電腦與 Shor 演算法的發展，傳統 RSA 與 ECC 非對稱加密面臨被加速破解的風險，因此國際標準機構（如 NIST）正積極推動「後量子密碼學（PQC）」。關於 PQC 的敘述何者正確？',
    options: [
      'PQC 是設計運行在「傳統電子電腦」上、但能抵抗量子電腦攻擊的數學演算法（如格基密碼）',
      'PQC 必須讓每位手機使用者都隨身攜帶一台低溫超導量子電腦才能加密',
      'PQC 只能用來加密圖片，無法用於金鑰封裝或數位簽章',
      '只要將密碼長度從 8 碼改成 10 碼，就屬於後量子密碼學標準',
    ],
    correctIndex: 0,
    explanation: '後量子密碼學（Post-Quantum Cryptography, PQC）並非使用量子硬體（如 QKD 量子金鑰分發），而是利用如格基（Lattice-based）等連量子電腦也難以快速求解的數學難題，在現有傳統硬體與網路上進行安全升級（例如 NIST 標準化的 ML-KEM、ML-DSA）。',
  },

  // =========================================================
  // 5. 新興科技應用：AI Agent、生成式 AI、ML/DL、NLP、Web 3.0、區塊鏈、IoT (6 題)
  // =========================================================
  {
    id: 'tech-1',
    difficulty: 'beginner',
    chapterTag: '第6篇｜人工智慧層次關係',
    topicGroup: 'AI 與新興科技應用',
    question: '關於人工智慧（AI）、機器學習（ML）與深度學習（DL）三者之間的包含關係，下列敘述何者正確？',
    options: [
      '人工智慧（AI）包含機器學習（ML），機器學習（ML）包含深度學習（DL）',
      '深度學習（DL）範圍最大，包含人工智慧（AI）與機器學習（ML）',
      '機器學習（ML）與人工智慧（AI）完全無關，僅用於硬體散熱',
      '深度學習（DL）不需要任何神經網路架構即可運作',
    ],
    correctIndex: 0,
    explanation: 'AI 是讓機器模擬人類智慧的廣義領域；機器學習是透過資料訓練模型而非寫死規則來達成 AI；深度學習則是機器學習中利用「多層類神經網路（Deep Neural Networks）」自動抽取特徵的分支。',
  },
  {
    id: 'tech-2',
    difficulty: 'beginner',
    chapterTag: '第6篇｜自然語言處理與生成式 AI',
    topicGroup: 'AI 與新興科技應用',
    question: '能夠理解人類語意、進行機器翻譯與文章摘要，並作為大型語言模型（LLM）核心基礎的人工智慧分支領域稱為？',
    options: [
      '自然語言處理（NLP, Natural Language Processing）',
      '電腦視覺（CV, Computer Vision）',
      '類比訊號調變（Modulation）',
      '分散式檔案配置表（FAT）',
    ],
    correctIndex: 0,
    explanation: '自然語言處理（NLP）結合語言學與機器學習技術，使電腦能解析、理解並生成人類自然語言；現代大型語言模型（LLM）與生成式 AI 對話系統便是建立在 Transformer 等 NLP 深度學習架構之上。',
  },
  {
    id: 'tech-3',
    difficulty: 'beginner',
    chapterTag: '第6篇｜物聯網（IoT）架構',
    topicGroup: 'AI 與新興科技應用',
    question: '智慧家庭與智慧工廠所建構的「物聯網（IoT）」系統，通常劃分為哪三個核心架構層次？',
    options: [
      '感知層（感測器擷取）、網路層（資料傳輸）、應用層（數據分析與服務）',
      '邏輯層、編譯層、組譯層',
      'BIOS 層、驅動層、光碟層',
      '鍵盤層、滑鼠層、顯示卡層',
    ],
    correctIndex: 0,
    explanation: '物聯網三層架構中，「感知層」透過溫濕度、RFID 或鏡頭等感測器蒐集環境數據；「網路層」經由 Wi-Fi、藍牙、5G 或 LoRa 傳遞資訊；「應用層」則將雲端或邊緣分析結果轉化為智慧控制與商業決策。',
  },
  {
    id: 'tech-4',
    difficulty: 'student',
    chapterTag: '第6篇｜區塊鏈與 Web 3.0 特性',
    topicGroup: 'AI 與新興科技應用',
    question: '相較於由大型平台集中掌控資料的 Web 2.0，結合區塊鏈技術的「Web 3.0」強調去中心化與資料自主權。下列何者是區塊鏈確保帳本「難以竄改」的關鍵設計？',
    options: [
      '每個區塊皆包含前一區塊的密碼學雜湊值並透過共識機制串連成鏈',
      '所有交易資料僅保存在單一銀行的私密 Excel 試算表中',
      '每個使用者每天都必須手動重新輸入一次所有歷史交易',
      '透過刪除舊區塊的方式防止他人查看歷史紀錄',
    ],
    correctIndex: 0,
    explanation: '區塊鏈將交易打包成區塊，每個區塊標頭都嵌入前一個區塊的雜湊值（Hash），且分散在多節點共同維護；若企圖竄改過去任一區塊，後續所有區塊的雜湊值皆會失效並被共識機制拒絕。',
  },
  {
    id: 'tech-5',
    difficulty: 'student',
    chapterTag: '第6篇｜AI Agent（人工智慧代理人）',
    topicGroup: 'AI 與新興科技應用',
    question: '近年興起的「AI Agent（智慧代理人）」與傳統單純一問一答的聊天機器人（Chatbot）相比，最主要的進階能力差異為何？',
    options: [
      '具備目標拆解、自主規劃（Planning）、記憶管理與呼叫外部工具（Tool Use）執行多步驟任務的能力',
      '只能在完全沒有網路與工具的狀態下輸出固定預設問候語',
      '無法讀取使用者輸入的文字，只能調整螢幕亮度',
      '不需要任何推理或判斷流程，純粹依賴隨機數產生答案',
    ],
    correctIndex: 0,
    explanation: 'AI Agent 以大型語言模型為核心大腦，能根據目標自行規劃步驟、查詢資料庫或呼叫 API（如搜尋、寄信、執行程式碼），並依環境回饋修正行動直到完成複雜任務。',
  },
  {
    id: 'tech-6',
    difficulty: 'boss',
    chapterTag: '第6篇｜生成式 AI 機制與幻覺風險',
    topicGroup: 'AI 與新興科技應用',
    question: '大型語言模型（LLM）在生成回答時偶爾會出現語氣自信但內容與事實不符的「幻覺（Hallucination）」現象，業界常結合哪一項技術，讓模型先檢索可靠外部知識庫再生成回答，以大幅降低幻覺？',
    options: [
      '檢索增強生成（RAG, Retrieval-Augmented Generation）',
      '單純提高溫度參數（Temperature）至最大值',
      '將所有訓練資料隨機打亂並移除詞嵌入（Embedding）',
      '改用 16 色點陣圖壓縮演算法處理文字',
    ],
    correctIndex: 0,
    explanation: 'RAG（檢索增強生成）先將使用者提問轉為向量，從企業文件或可信知識庫檢索最相關片段作為上下文提示（Context），再交由 LLM 統整作答，能有效減少憑空捏造並提供可追溯的資料來源。',
  },
];

/**
 * 依據難度挑選 5 題不重複題目：
 * - beginner: 優先抽取初學者題型（4~5 題）
 * - student: 混合學生核心題（3~4 題）與基礎/進階題
 * - boss: 優先抽取魔王級題型（3~4 題）與學生進階題
 */
export function selectMatchQuestions(difficulty: DifficultyId): QuestionItem[] {
  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const beginners = shuffle(QUESTION_BANK.filter((q) => q.difficulty === 'beginner'));
  const students = shuffle(QUESTION_BANK.filter((q) => q.difficulty === 'student'));
  const bosses = shuffle(QUESTION_BANK.filter((q) => q.difficulty === 'boss'));

  const picked: QuestionItem[] = [];
  const usedIds = new Set<string>();

  const pushFrom = (pool: QuestionItem[], count: number) => {
    for (const q of pool) {
      if (picked.length >= 5) break;
      if (count <= 0) break;
      if (!usedIds.has(q.id)) {
        picked.push(q);
        usedIds.add(q.id);
        count--;
      }
    }
  };

  if (difficulty === 'beginner') {
    pushFrom(beginners, 4);
    pushFrom(students, 1);
  } else if (difficulty === 'student') {
    pushFrom(students, 3);
    pushFrom(beginners, 1);
    pushFrom(bosses, 1);
  } else {
    pushFrom(bosses, 4);
    pushFrom(students, 1);
  }

  // Fallback fill if needed
  if (picked.length < 5) {
    const rest = shuffle(QUESTION_BANK);
    pushFrom(rest, 5 - picked.length);
  }

  // Shuffle option order for each selected question while keeping correctIndex accurate
  // (Except when options have explicit sequential ordering that still stays valid, wait: our options don't depend on A/B/C/D order!)
  return picked.map((q) => {
    const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex }));
    const shuffledOptions = shuffle(indexed);
    const newCorrectIndex = shuffledOptions.findIndex((o) => o.isCorrect) as 0 | 1 | 2 | 3;
    return {
      ...q,
      options: [
        shuffledOptions[0].text,
        shuffledOptions[1].text,
        shuffledOptions[2].text,
        shuffledOptions[3].text,
      ],
      correctIndex: newCorrectIndex,
    };
  });
}
