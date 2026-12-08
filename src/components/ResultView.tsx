import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Camera,
  CheckCircle2,
  Home,
  RotateCcw,
  Sparkles,
  TrendingDown,
  Trophy,
  XCircle,
} from 'lucide-react';
import { DIFFICULTY_CONFIGS, RANK_TIERS, getExpProgressInLevel } from '../data/ranks';
import type {
  DifficultyId,
  MatchExpBreakdown,
  MatchOpponent,
  RoundRecord,
} from '../types/game';
import { soundFx } from '../utils/sound';
import { AvatarFrame } from './AvatarFrame';

interface ResultViewProps {
  records: RoundRecord[];
  playerScore: number;
  aiScore: number;
  playerAvatarSrc: string;
  opponent: MatchOpponent;
  difficulty: DifficultyId;
  nextPlayableDifficulty: DifficultyId;
  expBreakdown: MatchExpBreakdown;
  soundEnabled: boolean;
  onPlayAgain: () => void;
  onRetakeAvatar: () => void;
  onBackToLobby: () => void;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

export function ResultView({
  records,
  playerScore,
  aiScore,
  playerAvatarSrc,
  opponent,
  difficulty,
  nextPlayableDifficulty,
  expBreakdown,
  soundEnabled,
  onPlayAgain,
  onRetakeAvatar,
  onBackToLobby,
}: ResultViewProps) {
  const [animatedExp, setAnimatedExp] = useState(expBreakdown.previousTotalExp);
  const [showLevelUpModal, setShowLevelUpModal] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong'>('all');

  const diffConfig = DIFFICULTY_CONFIGS[difficulty];
  const nextDiffConfig = DIFFICULTY_CONFIGS[nextPlayableDifficulty];
  const wasCurrentDifficultyRelocked =
    expBreakdown.newLevel < diffConfig.requiredLevel;

  // Animate EXP bar smoothly (forward on WIN, backward on LOSE)
  useEffect(() => {
    if (expBreakdown.outcome === 'WIN') {
      soundFx.victory(soundEnabled);
    } else if (expBreakdown.demoted) {
      soundFx.demote(soundEnabled);
    }

    const startExp = expBreakdown.previousTotalExp;
    const endExp = expBreakdown.newTotalExp;
    const durationMs = 1150;
    const startTime = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.round(startExp + (endExp - startExp) * eased);
      setAnimatedExp(current);

      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      } else if (expBreakdown.leveledUp) {
        soundFx.levelUp(soundEnabled);
        setShowLevelUpModal(true);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [expBreakdown, soundEnabled]);

  const animatedProgress = getExpProgressInLevel(animatedExp);
  const newRankInfo =
    RANK_TIERS.find((r) => r.level === expBreakdown.newLevel) ?? RANK_TIERS[0];

  const wrongCount = records.filter(
    (r) => r.playerChoice !== r.question.correctIndex
  ).length;

  const filteredRecords =
    reviewFilter === 'wrong'
      ? records.filter((r) => r.playerChoice !== r.question.correctIndex)
      : records;

  const outcomeBanner =
    expBreakdown.outcome === 'WIN'
      ? {
          heading: 'YOU WIN',
          kicker: '問道勝出・道心通達',
          subheading: `你成功擊敗 ${opponent.name}，修為大增！`,
          accentClass: 'text-amber-300',
          borderClass: 'border-amber-400/55',
        }
      : expBreakdown.outcome === 'DRAW'
      ? {
          heading: 'DRAW',
          kicker: '勢均力敵・平分秋色',
          subheading: '雙方打成平手，本場不扣修為 EXP，連勝歸零。',
          accentClass: 'text-teal-300',
          borderClass: 'border-teal-400/50',
        }
      : {
          heading: 'YOU LOSE',
          kicker: '論道落敗・修為受損',
          subheading: `此戰敗於 ${opponent.name}，先參透下方詳解再行雪恥！`,
          accentClass: 'text-rose-400',
          borderClass: 'border-rose-500/55',
        };

  const unlockedDifficultyNotice =
    expBreakdown.previousLevel < 2 && expBreakdown.newLevel >= 2
      ? '已解鎖「資工系學生」試煉（1.5x EXP）！'
      : expBreakdown.previousLevel < 4 && expBreakdown.newLevel >= 4
      ? '已解鎖「魔王級」試煉（2x EXP）！'
      : null;

  const relockedDifficultyNotice =
    expBreakdown.previousLevel >= 4 && expBreakdown.newLevel < 4
      ? '「魔王級」試煉已重新上鎖，需重新升回 Lv.4 方可開啟。'
      : expBreakdown.previousLevel >= 2 && expBreakdown.newLevel < 2
      ? '「資工系學生」試煉已重新上鎖，需重新升回 Lv.2 方可開啟。'
      : null;

  return (
    <div className="min-h-screen py-6 sm:py-10 px-4 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Demotion Red Alert Banner */}
        {expBreakdown.demoted && (
          <div
            role="alert"
            className="rounded-2xl border-2 border-rose-500 bg-rose-950/75 px-5 py-4 shadow-[0_0_28px_rgba(239,68,68,0.28)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-400/50 flex items-center justify-center text-rose-300 shrink-0">
                <TrendingDown className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-base sm:text-lg text-rose-100">
                  ⚠️ 段位下降！退回 Lv.{expBreakdown.newLevel}【{expBreakdown.newRankTitle}】
                </div>
                {relockedDifficultyNotice && (
                  <p className="text-xs sm:text-sm text-rose-200/90 mt-0.5">
                    {relockedDifficultyNotice}
                  </p>
                )}
              </div>
            </div>
            <span className="font-mono-nums text-xs font-bold text-rose-300 shrink-0">
              Lv.{expBreakdown.previousLevel} → Lv.{expBreakdown.newLevel}
            </span>
          </div>
        )}

        {/* Outcome & Score Comparison Card */}
        <section
          className={`xianxia-scroll-card rounded-2xl border ${outcomeBanner.borderClass} p-6 sm:p-8`}
        >
          <div className="text-center">
            <p className="text-xs font-mono-nums text-slate-400">
              {diffConfig.label}試煉 · {diffConfig.expMultiplier}x EXP 倍率
            </p>
            <div className="mt-1 text-xs font-semibold text-teal-300 tracking-wide">
              {outcomeBanner.kicker}
            </div>
            <h1
              className={`mt-1 font-display text-4xl sm:text-5xl font-black tracking-tight ${outcomeBanner.accentClass}`}
            >
              {outcomeBanner.heading}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-300">
              {outcomeBanner.subheading}
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            {/* Player Score */}
            <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-4 flex items-center gap-3.5">
              <AvatarFrame
                src={playerAvatarSrc}
                alt="修士頭像"
                variant="player"
                shape="circle"
                className="w-14 h-14 ring-2 ring-teal-400/50"
              />
              <div>
                <div className="text-xs text-slate-400">你的總分</div>
                <div className="font-mono-nums text-3xl font-extrabold text-teal-300">
                  {playerScore}
                </div>
              </div>
            </div>

            {/* Match Stats Summary */}
            <div className="text-center py-2 space-y-1">
              <div className="text-xs text-slate-400">答對題數</div>
              <div className="font-mono-nums text-2xl font-bold text-white">
                {records.length - wrongCount} / {records.length} 題
              </div>
              <div className="text-xs text-slate-400 font-mono-nums">
                分差{' '}
                {playerScore - aiScore >= 0
                  ? `+${playerScore - aiScore}`
                  : playerScore - aiScore}{' '}
                分
              </div>
            </div>

            {/* Master Fengxuzi Score */}
            <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-4 flex items-center justify-between sm:flex-row-reverse gap-3.5">
              <AvatarFrame
                src={opponent.avatarSrc}
                alt={opponent.name}
                variant="ai"
                shape="circle"
                halo
                className="w-14 h-14"
              />
              <div className="sm:text-right min-w-0">
                <div className="text-xs text-slate-400 truncate max-w-[175px]">
                  {opponent.name}
                </div>
                <div className="font-mono-nums text-3xl font-extrabold text-amber-300">
                  {aiScore}
                </div>
              </div>
            </div>
          </div>

          {/* Animated EXP & Level Progress */}
          <div className="mt-7 rounded-xl bg-slate-950/85 border border-slate-800 p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {expBreakdown.demoted ? (
                  <AlertTriangle className="w-5 h-5 text-rose-400" />
                ) : (
                  <Award className="w-5 h-5 text-teal-300" />
                )}
                <span className="font-display font-bold text-white text-base">
                  Lv.{animatedProgress.currentTier.level} {animatedProgress.currentTier.title}
                </span>
                {expBreakdown.leveledUp && (
                  <span className="text-xs font-bold text-amber-300 font-mono-nums">
                    ↑ 突破 Lv.{expBreakdown.newLevel}
                  </span>
                )}
                {expBreakdown.demoted && (
                  <span className="text-xs font-bold text-rose-400 font-mono-nums">
                    ↓ 降至 Lv.{expBreakdown.newLevel}
                  </span>
                )}
              </div>

              <div
                className={`font-mono-nums text-base font-extrabold ${
                  expBreakdown.outcome === 'WIN'
                    ? 'text-amber-300'
                    : expBreakdown.outcome === 'LOSE'
                    ? 'text-rose-400'
                    : 'text-slate-300'
                }`}
              >
                {expBreakdown.outcome === 'WIN'
                  ? `本場獲得 +${expBreakdown.expDelta} EXP`
                  : expBreakdown.outcome === 'LOSE'
                  ? `戰敗扣減 -${expBreakdown.lossPenaltyExp} EXP`
                  : '平手 0 EXP'}
              </div>
            </div>

            <div className="h-3.5 w-full rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-100 ${
                  expBreakdown.outcome === 'LOSE'
                    ? 'bg-gradient-to-r from-rose-500 via-red-400 to-amber-400'
                    : 'bg-gradient-to-r from-teal-400 via-cyan-300 to-amber-300'
                }`}
                style={{ width: `${animatedProgress.progressPercent}%` }}
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400 font-mono-nums">
              <span>
                {expBreakdown.outcome === 'WIN' ? (
                  <>
                    基礎 +{expBreakdown.baseExp} · 勝場 +{expBreakdown.resultBonus} · 連勝 +
                    {expBreakdown.streakBonus}（×{expBreakdown.multiplier} 倍率）
                  </>
                ) : expBreakdown.outcome === 'LOSE' ? (
                  <>
                    {diffConfig.label}落敗扣 {expBreakdown.lossPenaltyExp} EXP · 連勝歸零
                    {expBreakdown.newTotalExp === 0 ? '（已達 0 EXP 最低保護）' : ''}
                  </>
                ) : (
                  <>雙方平手不扣分（0 EXP）· 連勝歸零</>
                )}
              </span>
              <span className="text-slate-300">
                {animatedProgress.nextTier && animatedProgress.expRequiredForNext !== null
                  ? `${animatedProgress.expIntoLevel} / ${animatedProgress.expRequiredForNext} EXP`
                  : `${animatedExp} EXP（最高境界）`}
              </span>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <button
              type="button"
              onClick={onPlayAgain}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:brightness-105 text-slate-950 font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-all cursor-pointer min-h-[48px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>
                {wasCurrentDifficultyRelocked
                  ? `降階再戰（${nextDiffConfig.label}）`
                  : `再戰一場（${nextDiffConfig.label}）`}
              </span>
            </button>
            <button
              type="button"
              onClick={onRetakeAvatar}
              className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-200 font-semibold text-sm sm:text-base flex items-center justify-center gap-2 border border-slate-700 transition-colors cursor-pointer min-h-[48px]"
            >
              <Camera className="w-4 h-4" />
              <span>重拍頭像</span>
            </button>
            <button
              type="button"
              onClick={onBackToLobby}
              className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-100 font-semibold text-sm sm:text-base flex items-center justify-center gap-2 border border-slate-700 transition-colors cursor-pointer min-h-[48px]"
            >
              <Home className="w-4 h-4" />
              <span>返回大廳</span>
            </button>
          </div>
        </section>

        {/* Post-Match Question Review & Textbook Chapter Breakdown */}
        <section className="xianxia-scroll-card rounded-2xl border border-teal-500/25 p-5 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <BookOpen className="w-5 h-5 text-teal-400" />
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                  論道卷軸與計概觀念詳解
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  每題均標示課本章節標籤，方便快速定位複習單元
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-xl border border-slate-800 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setReviewFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  reviewFilter === 'all'
                    ? 'bg-teal-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                全部題目 ({records.length})
              </button>
              <button
                type="button"
                onClick={() => setReviewFilter('wrong')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  reviewFilter === 'wrong'
                    ? 'bg-rose-500 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                僅看錯題 ({wrongCount})
              </button>
            </div>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <p className="text-base font-semibold text-white">本場 5 題全部答對！</p>
              <p className="text-sm text-slate-400">
                可切換回「全部題目」複習所有章節觀念詳解。
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {filteredRecords.map((rec) => {
                const isPlayerCorrect = rec.playerChoice === rec.question.correctIndex;
                return (
                  <article
                    key={rec.question.id}
                    className="rounded-xl bg-slate-950/80 border border-slate-800 p-4 sm:p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-nums font-bold text-slate-200">
                          第 {rec.roundNumber} 題{rec.isDouble ? '（分數加倍 ×2）' : ''}
                        </span>
                        <span aria-hidden="true" className="text-slate-600">
                          ·
                        </span>
                        <span className="text-teal-300 font-medium">
                          {rec.question.chapterTag}
                        </span>
                      </div>

                      <div
                        className={`inline-flex items-center gap-1.5 font-mono-nums font-bold ${
                          isPlayerCorrect ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isPlayerCorrect ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>答對 +{rec.playerPoints} 分</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4" />
                            <span>
                              {rec.playerChoice === null ? '超時未答' : '答錯'} +0 分
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-white leading-relaxed">
                      {rec.question.question}
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {rec.question.options.map((opt, idx) => {
                        const isCorrect = idx === rec.question.correctIndex;
                        const isPlayerPick = rec.playerChoice === idx;
                        const isAiPick = rec.aiChoice === idx;

                        return (
                          <div
                            key={`${rec.question.id}-rev-${idx}`}
                            className={`rounded-lg px-3.5 py-2.5 border text-xs sm:text-sm flex items-center justify-between gap-2 ${
                              isCorrect
                                ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-100'
                                : isPlayerPick
                                ? 'bg-rose-950/50 border-rose-500/50 text-rose-100'
                                : 'bg-slate-900/60 border-slate-800/80 text-slate-400'
                            }`}
                          >
                            <span className="leading-snug">
                              <strong className="font-mono-nums mr-2">
                                {OPTION_LABELS[idx]}.
                              </strong>
                              {opt}
                            </span>

                            <span className="flex items-center gap-2 shrink-0 text-[11px] font-mono-nums">
                              {isPlayerPick && (
                                <span className="text-teal-300 font-semibold">你選此項</span>
                              )}
                              {isAiPick && (
                                <span className="text-amber-300 font-semibold">老祖選此項</span>
                              )}
                              {isCorrect && (
                                <span className="text-emerald-400 font-semibold">正解</span>
                              )}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="rounded-lg bg-[#070B19] border border-slate-800 px-4 py-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
                      <div className="font-semibold text-amber-300 mb-1">計概觀念詳解</div>
                      <p>{rec.question.explanation}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Level Up Celebration Modal */}
      {showLevelUpModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="levelup-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-gradient-to-b from-[#132145] to-[#090F22] border border-amber-400/60 p-7 text-center shadow-2xl space-y-4">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-amber-400/20 border border-amber-400/50 flex items-center justify-center text-amber-300">
              <Trophy className="w-9 h-9" />
            </div>

            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-300">
                <Sparkles className="w-4 h-4" />
                <span>LEVEL UP！境界突破</span>
                <Sparkles className="w-4 h-4" />
              </p>
              <h2
                id="levelup-title"
                className="font-display text-2xl sm:text-3xl font-extrabold text-white"
              >
                晉升為【{newRankInfo.title}】
              </h2>
              <p className="font-mono-nums text-sm text-teal-300 font-bold">
                Lv.{expBreakdown.previousLevel} → Lv.{expBreakdown.newLevel}
              </p>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">{newRankInfo.summary}</p>

            {unlockedDifficultyNotice && (
              <div className="rounded-xl bg-teal-500/15 border border-teal-400/40 px-4 py-2.5 text-xs sm:text-sm font-semibold text-teal-200">
                {unlockedDifficultyNotice}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowLevelUpModal(false)}
              className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:brightness-105 text-slate-950 font-bold text-sm sm:text-base transition-all cursor-pointer"
            >
              繼續查看戰果
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
