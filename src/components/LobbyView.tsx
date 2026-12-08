import {
  BookOpen,
  CheckCircle2,
  Flame,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DIFFICULTY_CONFIGS,
  MASTER_AVATAR_SRC,
  MASTER_OPPONENT_NAME,
  RANK_TIERS,
  XIANXIA_CREST_SRC,
  getExpProgressInLevel,
  getScaledAiStats,
} from '../data/ranks';
import { QUESTION_BANK } from '../data/questions';
import type { DifficultyId, PlayerProgress } from '../types/game';
import { AvatarFrame } from './AvatarFrame';

interface LobbyViewProps {
  progress: PlayerProgress;
  playerAvatarSrc: string;
  selectedDifficulty: DifficultyId;
  onSelectDifficulty: (diff: DifficultyId) => void;
  onStartMatch: () => void;
  onToggleSound: () => void;
  onOpenResetModal: () => void;
}

const TOPIC_SUMMARIES: { title: string; scope: string; count: number }[] = [
  {
    title: '計算機組織與數位表示',
    scope: '馮紐曼架構、二進位與 2 的補數、Unicode、CPU 指令週期、記憶體階層、半加器',
    count: QUESTION_BANK.filter((q) => q.topicGroup === '計算機組織與數位表示').length,
  },
  {
    title: '作業系統、網路與 CDN',
    scope: '虛擬記憶體、行程與執行緒、死結四條件、OSI 七層、DNS、TCP/UDP、CDN 邊緣節點',
    count: QUESTION_BANK.filter((q) => q.topicGroup === '作業系統、網路與 CDN').length,
  },
  {
    title: '演算法與資料庫設計',
    scope: '堆疊 LIFO、二元搜尋 O(log n)、時間複雜度排序、ER 圖符號、1NF 至 3NF 正規化',
    count: QUESTION_BANK.filter((q) => q.topicGroup === '演算法與資料庫設計').length,
  },
  {
    title: '資訊安全與現代密碼學',
    scope: 'AAA 安全框架、AES 與 RSA、SHA-256 雜湊、數位簽章、零信任架構、後量子密碼學 PQC',
    count: QUESTION_BANK.filter((q) => q.topicGroup === '資訊安全與現代密碼學').length,
  },
  {
    title: 'AI 與新興科技應用',
    scope: 'AI / ML / DL 階層、NLP 與 RAG、AI Agent 自主規劃、區塊鏈與 Web 3.0、物聯網三層架構',
    count: QUESTION_BANK.filter((q) => q.topicGroup === 'AI 與新興科技應用').length,
  },
];

export function LobbyView({
  progress,
  playerAvatarSrc,
  selectedDifficulty,
  onSelectDifficulty,
  onStartMatch,
  onToggleSound,
  onOpenResetModal,
}: LobbyViewProps) {
  const { currentTier, nextTier, expIntoLevel, expRequiredForNext, progressPercent } =
    getExpProgressInLevel(progress.totalExp);

  const difficulties = (['beginner', 'student', 'boss'] as DifficultyId[]).map(
    (id) => DIFFICULTY_CONFIGS[id]
  );

  const activeConfig = DIFFICULTY_CONFIGS[selectedDifficulty];
  const isSelectedLocked = currentTier.level < activeConfig.requiredLevel;

  const winRate =
    progress.matchesPlayed > 0
      ? Math.round((progress.wins / progress.matchesPlayed) * 100)
      : 0;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar: 3 zones */}
      <header className="border-b border-teal-500/20 bg-[#070B19]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg sm:text-xl font-black tracking-wide text-amber-300 whitespace-nowrap shrink-0"
          >
            計概知識王
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a
              href="#arena-setup"
              className="hover:text-teal-300 transition-colors whitespace-nowrap shrink-0"
            >
              問道論劍
            </a>
            <a
              href="#rank-roadmap"
              className="hover:text-teal-300 transition-colors whitespace-nowrap shrink-0"
            >
              境界階梯
            </a>
            <a
              href="#curriculum-scope"
              className="hover:text-teal-300 transition-colors whitespace-nowrap shrink-0"
            >
              藏經閣題庫
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onToggleSound}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border border-teal-500/30 bg-slate-900/80 text-slate-200 hover:border-amber-400/60 hover:text-amber-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={progress.soundEnabled ? '關閉遊戲音效' : '開啟遊戲音效'}
            >
              {progress.soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-teal-400" />
                  <span>靈音：開</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 text-slate-400" />
                  <span>靈音：關</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        {/* Player Cultivation & Rank Info Bar */}
        <section
          aria-label="修士境界與戰績資訊"
          className="xianxia-scroll-card rounded-2xl border border-teal-500/25 p-4 sm:p-6"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            {/* Avatar + Level + Title */}
            <div className="flex items-center gap-4 min-w-0">
              <AvatarFrame
                src={playerAvatarSrc}
                alt="修士頭像"
                variant="player"
                shape="circle"
                className="w-16 h-16 sm:w-18 sm:h-18 ring-2 ring-teal-400/50"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-mono-nums text-sm font-bold text-teal-300">
                    Lv.{currentTier.level}
                  </span>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                    {currentTier.title}
                  </h2>
                </div>
                <p className="mt-1 text-xs sm:text-sm text-slate-400">
                  {currentTier.summary}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300 font-mono-nums">
                  <span className="inline-flex items-center gap-1.5 text-amber-300 font-semibold">
                    <Flame className="w-3.5 h-3.5" />
                    連勝 {progress.streak} 場
                  </span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span>
                    戰績 {progress.wins} 勝 / {progress.matchesPlayed} 場（勝率 {winRate}%）
                  </span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span>最高連勝 {progress.bestStreak}</span>
                </div>
              </div>
            </div>

            {/* EXP Progress Bar + Reset Progress Button */}
            <div className="lg:w-[410px] shrink-0 space-y-2.5">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="text-slate-300 font-medium">
                  {nextTier ? `突破至 Lv.${nextTier.level} ${nextTier.title}` : '已證大道巔峰'}
                </span>
                <span className="font-mono-nums font-semibold text-teal-300">
                  {nextTier && expRequiredForNext !== null
                    ? `${expIntoLevel} / ${expRequiredForNext} EXP`
                    : `${progress.totalExp} EXP（MAX）`}
                </span>
              </div>

              <div className="h-3 w-full rounded-full bg-slate-950 border border-teal-500/25 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal-400 via-cyan-300 to-amber-300 transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-mono-nums">總修為經驗：{progress.totalExp} EXP</span>
                <button
                  type="button"
                  onClick={onOpenResetModal}
                  className="inline-flex items-center gap-1 text-slate-400 hover:text-rose-300 transition-colors py-1 px-1.5 rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>重置進度</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Hero & Match Setup */}
        <section
          id="arena-setup"
          className="xianxia-scroll-card rounded-2xl border border-teal-500/25 p-5 sm:p-8"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 flex flex-col items-start space-y-5">
              <div className="flex items-center gap-4">
                <AvatarFrame
                  src={XIANXIA_CREST_SRC}
                  alt="科技修仙論道徽章"
                  variant="crest"
                  className="w-20 h-20 rounded-2xl ring-2 ring-amber-400/45"
                />
                <div>
                  <p className="text-xs font-medium text-teal-300 tracking-wide">
                    資工宗門試煉・全華第 21 版藏經閣
                  </p>
                  <h1 className="mt-1 font-display text-3xl sm:text-4xl font-black tracking-tight text-white text-balance">
                    計概知識王
                  </h1>
                </div>
              </div>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                踏入電子靈脈問道台，迎戰鎮宗長老「{MASTER_OPPONENT_NAME}」！開局可拍攝選手靈影大頭照，進行 5 題限時 10 秒快問快答，勝出累積 EXP 突破境界，落敗則會折損修為甚至掉段降級！
              </p>

              {/* Master Fengxuzi Preview Card */}
              <div className="w-full rounded-xl bg-slate-950/75 border border-amber-400/25 p-3.5 flex items-center gap-4">
                <AvatarFrame
                  src={MASTER_AVATAR_SRC}
                  alt={MASTER_OPPONENT_NAME}
                  variant="ai"
                  shape="circle"
                  halo
                  className="w-14 h-14"
                />
                <div className="min-w-0">
                  <div className="text-xs text-amber-300 font-semibold">本界守關大能</div>
                  <div className="font-display text-base font-bold text-white truncate">
                    {MASTER_OPPONENT_NAME}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    神識與出招速度將隨你的境界同步提升
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 w-full text-center">
                <div className="rounded-xl bg-slate-950/75 border border-slate-800/90 p-3">
                  <div className="font-mono-nums text-lg font-bold text-teal-300">5 題</div>
                  <div className="text-xs text-slate-400 mt-0.5">每局不重複</div>
                </div>
                <div className="rounded-xl bg-slate-950/75 border border-slate-800/90 p-3">
                  <div className="font-mono-nums text-lg font-bold text-amber-300">10 秒</div>
                  <div className="text-xs text-slate-400 mt-0.5">速度靈力加成</div>
                </div>
                <div className="rounded-xl bg-slate-950/75 border border-slate-800/90 p-3">
                  <div className="font-mono-nums text-lg font-bold text-yellow-300">×2</div>
                  <div className="text-xs text-slate-400 mt-0.5">第 5 題加倍</div>
                </div>
              </div>
            </div>

            {/* Difficulty Selection + Primary CTA */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-white">選擇試煉難度</h2>
                <span className="text-xs text-slate-400">
                  老祖強度依 Lv.{currentTier.level} 動態調整 · 戰敗將扣 EXP
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {difficulties.map((diff) => {
                  const locked = currentTier.level < diff.requiredLevel;
                  const isSelected = selectedDifficulty === diff.id;
                  const scaledAi = getScaledAiStats(currentTier.level, diff.id);

                  return (
                    <button
                      key={diff.id}
                      type="button"
                      disabled={locked}
                      onClick={() => onSelectDifficulty(diff.id)}
                      className={`text-left rounded-xl p-4 border transition-all duration-150 flex flex-col justify-between min-h-[158px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                        locked
                          ? 'bg-slate-950/60 border-slate-800 text-slate-500 cursor-not-allowed'
                          : isSelected
                          ? 'bg-[#111E3B] border-amber-400 shadow-[0_0_0_1px_rgba(251,191,36,0.45)] text-white cursor-pointer'
                          : 'bg-slate-950/75 border-slate-800 hover:border-teal-400/60 text-slate-200 cursor-pointer'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-base">{diff.label}</span>
                          {locked ? (
                            <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                          ) : (
                            <span
                              className={`font-mono-nums text-xs font-bold ${
                                isSelected ? 'text-amber-300' : 'text-teal-300'
                              }`}
                            >
                              {diff.expMultiplier}x EXP
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed opacity-85">
                          {diff.subtitle}
                        </p>
                      </div>

                      <div className="mt-4 pt-2.5 border-t border-slate-800/80 space-y-1 text-[11px] font-mono-nums">
                        {locked ? (
                          <div className="text-amber-400/90 font-medium">
                            需達 Lv.{diff.requiredLevel} 解鎖
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center justify-between text-slate-400">
                              <span>
                                老祖 {Math.round(scaledAi.accuracy * 100)}% ·{' '}
                                {(scaledAi.minDelayMs / 1000).toFixed(1)}–
                                {(scaledAi.maxDelayMs / 1000).toFixed(1)}s
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-rose-400/90">
                                落敗 -{diff.lossPenaltyExp} EXP
                              </span>
                              {isSelected && (
                                <span className="text-amber-300 font-semibold">已選</span>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl bg-slate-950/70 border border-slate-800 px-4 py-3 text-xs sm:text-sm text-slate-300 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <span>{activeConfig.focusDescription}</span>
              </div>

              <button
                type="button"
                disabled={isSelectedLocked}
                onClick={onStartMatch}
                className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-300 hover:brightness-105 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-bold text-base sm:text-lg shadow-lg shadow-amber-500/15 transition-all flex items-center justify-center gap-2.5 min-h-[52px] cursor-pointer"
              >
                <Swords className="w-5 h-5" />
                <span>踏入問道台・開始論道（{activeConfig.label}）</span>
              </button>
            </div>
          </div>
        </section>

        {/* Rank Tiers & Textbook Coverage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Rank Roadmap */}
          <section
            id="rank-roadmap"
            className="lg:col-span-6 xianxia-scroll-card rounded-2xl border border-teal-500/25 p-5 sm:p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <Trophy className="w-5 h-5 text-amber-400" />
                <h2 className="font-display text-lg font-bold text-white">境界階梯與解鎖門檻</h2>
              </div>
              <span className="text-xs text-slate-400 font-mono-nums">共 7 重境界</span>
            </div>

            <div className="divide-y divide-slate-800/80">
              {RANK_TIERS.map((tier) => {
                const reached = currentTier.level >= tier.level;
                const isCurrent = currentTier.level === tier.level;
                const unlockHint =
                  tier.level === 2
                    ? '解鎖：資工系學生'
                    : tier.level === 4
                    ? '解鎖：魔王級'
                    : null;

                return (
                  <div
                    key={tier.level}
                    className={`py-3 flex items-center justify-between gap-3 ${
                      isCurrent ? 'text-white' : reached ? 'text-slate-200' : 'text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`font-mono-nums text-xs font-bold w-10 shrink-0 ${
                          isCurrent
                            ? 'text-amber-300'
                            : reached
                            ? 'text-teal-300'
                            : 'text-slate-500'
                        }`}
                      >
                        Lv.{tier.level}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm truncate">{tier.title}</span>
                          {isCurrent && (
                            <span className="text-xs font-medium text-amber-300 shrink-0">
                              目前境界
                            </span>
                          )}
                        </div>
                        {unlockHint && (
                          <div className="text-xs text-teal-300/90 mt-0.5">{unlockHint}</div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 font-mono-nums text-xs">
                      <span>{tier.minExp} EXP</span>
                      {reached && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Curriculum Coverage */}
          <section
            id="curriculum-scope"
            className="lg:col-span-6 xianxia-scroll-card rounded-2xl border border-teal-500/25 p-5 sm:p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-teal-400" />
                <h2 className="font-display text-lg font-bold text-white">藏經閣題庫範圍</h2>
              </div>
              <span className="text-xs text-slate-400 font-mono-nums">
                內建 {QUESTION_BANK.length} 題法訣
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-400 mb-4 leading-relaxed">
              法訣典籍依循全華出版《計算機概論－智慧網路與資安時代（第21版）》（趙坤茂、張雅惠、黃俊穎、黃寶萱 著）核心單元編撰，論道結束後可於卷軸內詳閱章節定位與觀念解析。
            </p>

            <div className="divide-y divide-slate-800/80">
              {TOPIC_SUMMARIES.map((topic, idx) => (
                <div key={topic.title} className="py-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-100">
                      0{idx + 1}. {topic.title}
                    </h3>
                    <span className="font-mono-nums text-xs text-teal-300 shrink-0">
                      {topic.count} 題
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{topic.scope}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-teal-500/15 py-5 px-4 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-400/70" />
            修為境界自動銘刻於本機瀏覽器（localStorage）
          </span>
          <span>計概知識王 · 科技修仙問道系統</span>
        </div>
      </footer>
    </div>
  );
}
