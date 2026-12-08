import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  LogOut,
  Sparkles,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { DIFFICULTY_CONFIGS } from '../data/ranks';
import type {
  DifficultyId,
  MatchOpponent,
  QuestionItem,
  RankTier,
  RoundRecord,
} from '../types/game';
import { soundFx } from '../utils/sound';
import { AvatarFrame } from './AvatarFrame';

interface BattleViewProps {
  questions: QuestionItem[];
  difficulty: DifficultyId;
  playerRank: RankTier;
  playerAvatarSrc: string;
  opponent: MatchOpponent;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onFinishMatch: (records: RoundRecord[], playerScore: number, aiScore: number) => void;
  onExitToLobby: () => void;
}

const ROUND_DURATION_SEC = 10;
const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

function computePoints(
  choice: number | null,
  correctIndex: number,
  remainingSec: number,
  isDouble: boolean
): number {
  if (choice === null || choice !== correctIndex) return 0;
  const speedBonus = Math.max(0, Math.min(10, Math.round(remainingSec))) * 10;
  const base = 100 + speedBonus;
  return isDouble ? base * 2 : base;
}

export function BattleView({
  questions,
  difficulty,
  playerRank,
  playerAvatarSrc,
  opponent,
  soundEnabled,
  onToggleSound,
  onFinishMatch,
  onExitToLobby,
}: BattleViewProps) {
  const [roundIndex, setRoundIndex] = useState(0);
  const [phase, setPhase] = useState<'ANSWERING' | 'REVEAL'>('ANSWERING');
  const [timeLeft, setTimeLeft] = useState(ROUND_DURATION_SEC);

  const [playerChoice, setPlayerChoice] = useState<number | null>(null);
  const [playerRemainingSec, setPlayerRemainingSec] = useState(0);

  const [aiChoice, setAiChoice] = useState<number | null>(null);
  const [aiRemainingSec, setAiRemainingSec] = useState(0);

  const [playerScore, setPlayerScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [records, setRecords] = useState<RoundRecord[]>([]);
  const [lastRoundSummary, setLastRoundSummary] = useState<{
    playerPts: number;
    aiPts: number;
  } | null>(null);

  const [correctStreak, setCorrectStreak] = useState(0);
  const [wrongStreak, setWrongStreak] = useState(0);

  const roundStartRef = useRef<number>(performance.now());
  const revealedRef = useRef<boolean>(false);
  const advancedRef = useRef<boolean>(false);
  const lastTickIntRef = useRef<number>(ROUND_DURATION_SEC);

  const playerChoiceRef = useRef<number | null>(null);
  const playerSecRef = useRef<number>(0);
  const aiChoiceRef = useRef<number | null>(null);
  const aiSecRef = useRef<number>(0);
  const soundEnabledRef = useRef<boolean>(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const currentQuestion = questions[roundIndex];
  const isDoubleRound = roundIndex === questions.length - 1;
  const diffConfig = useMemo(() => DIFFICULTY_CONFIGS[difficulty], [difficulty]);

  const triggerReveal = useCallback(() => {
    if (revealedRef.current || !currentQuestion) return;
    revealedRef.current = true;

    const pChoice = playerChoiceRef.current;
    const pSec = playerSecRef.current;
    const aChoice = aiChoiceRef.current;
    const aSec = aiSecRef.current;

    const isPlayerRight = pChoice === currentQuestion.correctIndex;
    const pPts = computePoints(pChoice, currentQuestion.correctIndex, pSec, isDoubleRound);
    const aPts = computePoints(aChoice, currentQuestion.correctIndex, aSec, isDoubleRound);

    if (isPlayerRight) {
      soundFx.correct(soundEnabledRef.current);
      setCorrectStreak((prev) => prev + 1);
      setWrongStreak(0);
    } else {
      soundFx.wrong(soundEnabledRef.current);
      setCorrectStreak(0);
      setWrongStreak((prev) => prev + 1);
    }

    const newRecord: RoundRecord = {
      roundNumber: roundIndex + 1,
      isDouble: isDoubleRound,
      question: currentQuestion,
      playerChoice: pChoice,
      playerRemainingSec: pSec,
      playerPoints: pPts,
      aiChoice: aChoice,
      aiRemainingSec: aSec,
      aiPoints: aPts,
    };

    setPlayerScore((prev) => prev + pPts);
    setAiScore((prev) => prev + aPts);
    setRecords((prev) => [...prev, newRecord]);
    setLastRoundSummary({ playerPts: pPts, aiPts: aPts });
    setPhase('REVEAL');
  }, [currentQuestion, isDoubleRound, roundIndex]);

  useEffect(() => {
    if (!currentQuestion) return;

    revealedRef.current = false;
    advancedRef.current = false;
    playerChoiceRef.current = null;
    playerSecRef.current = 0;
    aiChoiceRef.current = null;
    aiSecRef.current = 0;
    lastTickIntRef.current = ROUND_DURATION_SEC;

    setPhase('ANSWERING');
    setTimeLeft(ROUND_DURATION_SEC);
    setPlayerChoice(null);
    setPlayerRemainingSec(0);
    setAiChoice(null);
    setAiRemainingSec(0);
    setLastRoundSummary(null);

    roundStartRef.current = performance.now();

    const delaySpan = Math.max(0, opponent.maxDelayMs - opponent.minDelayMs);
    const aiDelayMs = opponent.minDelayMs + Math.random() * delaySpan;

    const aiTimer = window.setTimeout(() => {
      if (revealedRef.current) return;

      const isCorrect = Math.random() < opponent.accuracy;
      let chosen: number;
      if (isCorrect) {
        chosen = currentQuestion.correctIndex;
      } else {
        const wrongIndices = [0, 1, 2, 3].filter((i) => i !== currentQuestion.correctIndex);
        chosen = wrongIndices[Math.floor(Math.random() * wrongIndices.length)];
      }

      const elapsedSec = (performance.now() - roundStartRef.current) / 1000;
      const remSec = Math.max(0, ROUND_DURATION_SEC - elapsedSec);

      aiChoiceRef.current = chosen;
      aiSecRef.current = remSec;
      setAiChoice(chosen);
      setAiRemainingSec(remSec);

      if (playerChoiceRef.current !== null) {
        triggerReveal();
      }
    }, aiDelayMs);

    const interval = window.setInterval(() => {
      if (revealedRef.current) return;
      const elapsedSec = (performance.now() - roundStartRef.current) / 1000;
      const remaining = Math.max(0, ROUND_DURATION_SEC - elapsedSec);
      setTimeLeft(remaining);

      const ceilSec = Math.ceil(remaining);
      if (ceilSec <= 3 && ceilSec > 0 && ceilSec < lastTickIntRef.current) {
        lastTickIntRef.current = ceilSec;
        soundFx.tick(soundEnabledRef.current);
      }

      if (remaining <= 0) {
        setTimeLeft(0);
        triggerReveal();
      }
    }, 50);

    return () => {
      window.clearTimeout(aiTimer);
      window.clearInterval(interval);
    };
  }, [
    roundIndex,
    currentQuestion,
    opponent.accuracy,
    opponent.minDelayMs,
    opponent.maxDelayMs,
    triggerReveal,
  ]);

  const handleSelectOption = useCallback(
    (index: number) => {
      if (phase !== 'ANSWERING' || playerChoiceRef.current !== null || revealedRef.current) {
        return;
      }
      const elapsedSec = (performance.now() - roundStartRef.current) / 1000;
      const remSec = Math.max(0, ROUND_DURATION_SEC - elapsedSec);

      playerChoiceRef.current = index;
      playerSecRef.current = remSec;
      setPlayerChoice(index);
      setPlayerRemainingSec(remSec);
      soundFx.click(soundEnabledRef.current);

      if (aiChoiceRef.current !== null) {
        triggerReveal();
      }
    },
    [phase, triggerReveal]
  );

  const handleAdvanceRound = useCallback(() => {
    if (advancedRef.current) return;
    advancedRef.current = true;

    if (roundIndex + 1 < questions.length) {
      setRoundIndex((prev) => prev + 1);
    } else {
      onFinishMatch(records, playerScore, aiScore);
    }
  }, [aiScore, onFinishMatch, playerScore, questions.length, records, roundIndex]);

  useEffect(() => {
    if (phase !== 'REVEAL') return;
    const timer = window.setTimeout(() => {
      handleAdvanceRound();
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [phase, handleAdvanceRound]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase === 'ANSWERING') {
        const key = e.key.toUpperCase();
        if (key === '1' || key === 'A') handleSelectOption(0);
        else if (key === '2' || key === 'B') handleSelectOption(1);
        else if (key === '3' || key === 'C') handleSelectOption(2);
        else if (key === '4' || key === 'D') handleSelectOption(3);
      } else if (phase === 'REVEAL' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleAdvanceRound();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleSelectOption, handleAdvanceRound]);

  if (!currentQuestion) return null;

  const timerPercent = Math.max(0, Math.min(100, (timeLeft / ROUND_DURATION_SEC) * 100));
  const timerColor =
    timeLeft > 4
      ? 'from-teal-400 to-cyan-300'
      : timeLeft > 2
      ? 'from-amber-400 to-yellow-400'
      : 'from-rose-500 to-red-400';

  const maxPossibleScale = 1200;
  const playerBarPct = Math.min(100, Math.round((playerScore / maxPossibleScale) * 100));
  const aiBarPct = Math.min(100, Math.round((aiScore / maxPossibleScale) * 100));

  const isOnFire = correctStreak >= 2;
  const isHighFire = correctStreak >= 3;
  const isInDanger = wrongStreak >= 2;

  const questionContainerEffectClass = isOnFire
    ? isHighFire
      ? 'fire-streak-high border-amber-400'
      : 'fire-streak-low border-orange-400'
    : isInDanger
    ? 'danger-streak-border danger-shake-once border-rose-500'
    : 'border-teal-500/25';

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-300 ${
        isInDanger ? 'shadow-[inset_0_0_85px_rgba(220,38,38,0.25)]' : ''
      }`}
    >
      {/* Compact Battle Utility Header */}
      <header className="border-b border-teal-500/20 bg-[#070B19]/90 backdrop-blur-md">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onExitToLobby}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>離開問道台</span>
          </button>

          <div className="font-mono-nums text-xs sm:text-sm font-semibold text-slate-200 whitespace-nowrap">
            第 {roundIndex + 1} / {questions.length} 題
            <span className="text-slate-500 mx-2">·</span>
            <span className="text-teal-300">{diffConfig.label}</span>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 border border-teal-500/30 text-slate-300 hover:text-white whitespace-nowrap cursor-pointer"
            aria-label={soundEnabled ? '關閉靈音' : '開啟靈音'}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-teal-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500" />
            )}
            <span className="hidden sm:inline">{soundEnabled ? '靈音開' : '靈音關'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 py-4 sm:py-6 flex flex-col gap-4">
        {/* Top Battle HUD: Player vs Master Fengxuzi */}
        <section
          aria-label="雙方即時分數與狀態"
          className={`xianxia-scroll-card rounded-2xl border p-4 sm:p-5 transition-all duration-300 ${
            isOnFire
              ? isHighFire
                ? 'fire-streak-high border-amber-400'
                : 'fire-streak-low border-orange-400'
              : 'border-teal-500/25'
          }`}
        >
          <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
            {/* Player HUD */}
            <div className="md:col-span-5 flex items-center gap-3.5">
              <AvatarFrame
                src={playerAvatarSrc}
                alt="修士頭像"
                variant="player"
                shape="circle"
                className={`w-12 h-12 sm:w-14 sm:h-14 ring-2 ${
                  isOnFire
                    ? 'ring-amber-400'
                    : isInDanger
                    ? 'ring-rose-500'
                    : 'ring-teal-400/55'
                }`}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="truncate">
                    <span className="text-sm sm:text-base font-bold text-white">你</span>
                    <span className="ml-2 text-xs text-teal-300 font-mono-nums">
                      Lv.{playerRank.level} {playerRank.title}
                    </span>
                  </div>
                  <span className="font-mono-nums text-xl sm:text-2xl font-extrabold text-teal-300 shrink-0">
                    {playerScore}
                  </span>
                </div>

                <div className="mt-2 h-2 w-full rounded-full bg-slate-950 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal-400 to-cyan-300 transition-all duration-300"
                    style={{ width: `${playerBarPct}%` }}
                  />
                </div>

                <div className="mt-1.5 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-1.5">
                    {questions.map((q, idx) => {
                      const rec = records[idx];
                      const style = rec
                        ? rec.playerChoice === q.correctIndex
                          ? 'bg-emerald-400'
                          : 'bg-rose-500'
                        : idx === roundIndex
                        ? 'bg-teal-300'
                        : 'bg-slate-700';
                      return <span key={q.id} className={`h-1.5 w-5 rounded-full ${style}`} />;
                    })}
                  </div>
                  <span>
                    {playerChoice !== null
                      ? phase === 'ANSWERING'
                        ? '已出招'
                        : playerChoice === currentQuestion.correctIndex
                        ? '本題答對'
                        : '本題答錯'
                      : phase === 'REVEAL'
                      ? '未作答'
                      : '凝神推演'}
                  </span>
                </div>
              </div>
            </div>

            {/* Center Timer */}
            <div className="md:col-span-1 flex md:flex-col items-center justify-between md:justify-center gap-2 py-1 border-y md:border-y-0 border-slate-800/80">
              <div className="flex items-center gap-1.5 text-slate-300">
                <Clock
                  className={`w-4 h-4 ${
                    timeLeft <= 3 && phase === 'ANSWERING' ? 'text-rose-400' : 'text-amber-300'
                  }`}
                />
                <span className="text-xs md:hidden">剩餘時間</span>
              </div>
              <div
                className={`font-mono-nums text-2xl sm:text-3xl font-extrabold ${
                  timeLeft <= 3 && phase === 'ANSWERING' ? 'text-rose-400' : 'text-white'
                }`}
              >
                {timeLeft.toFixed(1)}s
              </div>
            </div>

            {/* Master Fengxuzi HUD */}
            <div className="md:col-span-5 flex items-center gap-3.5 md:flex-row-reverse">
              <AvatarFrame
                src={opponent.avatarSrc}
                alt={opponent.name}
                variant="ai"
                shape="circle"
                halo
                className="w-12 h-12 sm:w-14 sm:h-14"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2 md:flex-row-reverse">
                  <div className="truncate md:text-right">
                    <span className="text-sm sm:text-base font-bold text-white">
                      {opponent.name}
                    </span>
                    <span className="ml-2 text-xs text-amber-300 font-mono-nums">
                      Lv.{opponent.level}
                    </span>
                  </div>
                  <span className="font-mono-nums text-xl sm:text-2xl font-extrabold text-amber-300 shrink-0">
                    {aiScore}
                  </span>
                </div>

                <div className="mt-2 h-2 w-full rounded-full bg-slate-950 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 transition-all duration-300 md:ml-auto"
                    style={{ width: `${aiBarPct}%` }}
                  />
                </div>

                <div className="mt-1.5 flex items-center justify-between md:flex-row-reverse text-xs">
                  <div className="flex items-center gap-1.5">
                    {questions.map((q, idx) => {
                      const rec = records[idx];
                      const style = rec
                        ? rec.aiChoice === q.correctIndex
                          ? 'bg-emerald-400'
                          : 'bg-rose-500'
                        : idx === roundIndex
                        ? 'bg-amber-300'
                        : 'bg-slate-700';
                      return <span key={q.id} className={`h-1.5 w-5 rounded-full ${style}`} />;
                    })}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 font-medium ${
                      aiChoice !== null ? 'text-emerald-300' : 'text-slate-400'
                    }`}
                  >
                    {aiChoice !== null ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>已作答</span>
                      </>
                    ) : phase === 'REVEAL' ? (
                      <span>未作答</span>
                    ) : (
                      <span>老祖推演中...</span>
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 10s Countdown Bar */}
          <div className="mt-4 h-2.5 w-full rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${timerColor} transition-[width] duration-75 ease-linear`}
              style={{ width: `${timerPercent}%` }}
            />
          </div>
        </section>

        {/* Streak Fire Banner OR Wrong Streak Red Alert Banner */}
        {isOnFire && (
          <div
            role="status"
            className={`rounded-xl px-4 py-2.5 border flex items-center justify-between gap-3 ${
              isHighFire
                ? 'bg-gradient-to-r from-orange-600/30 via-amber-500/25 to-red-600/30 border-amber-400 text-amber-100'
                : 'bg-gradient-to-r from-orange-500/20 via-amber-500/15 to-orange-500/20 border-orange-400/70 text-orange-100'
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
              <Flame className="w-5 h-5 text-amber-300 animate-flame-flicker shrink-0" />
              <span>
                🔥 {correctStreak} 連擊燃燒中！
                {isHighFire ? '（靈火焚天・節奏極佳！）' : ''}
              </span>
            </div>
            <span className="font-mono-nums text-xs text-amber-200 font-semibold shrink-0">
              STREAK ×{correctStreak}
            </span>
          </div>
        )}

        {isInDanger && (
          <div
            role="alert"
            className="rounded-xl px-4 py-2.5 border border-rose-500/85 bg-rose-950/65 text-rose-100 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
              <span>⚠️ 連續答錯！穩住陣腳（心魔警訊・連錯 {wrongStreak} 題）</span>
            </div>
            <span className="text-xs text-rose-300 font-medium shrink-0">
              答對即可破除警戒
            </span>
          </div>
        )}

        {/* Double Points Banner on Round 5 */}
        {isDoubleRound && (
          <div className="rounded-xl bg-gradient-to-r from-amber-500/20 via-yellow-500/15 to-amber-500/20 border border-amber-400/60 px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-amber-200 font-bold text-sm sm:text-base">
              <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
              <span>第 5 題・大道決勝加倍題（Double ×2）</span>
            </div>
            <span className="font-mono-nums text-xs sm:text-sm font-semibold text-amber-300 shrink-0">
              本題得分雙倍計算！
            </span>
          </div>
        )}

        {/* Question Card & Options */}
        <section
          key={`q-card-${roundIndex}-${wrongStreak}`}
          className={`flex-1 xianxia-scroll-card rounded-2xl border p-5 sm:p-7 flex flex-col justify-between gap-6 transition-all duration-300 ${questionContainerEffectClass}`}
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-teal-300/90 font-medium">
              <span>{currentQuestion.chapterTag}</span>
              <span className="text-slate-400 font-mono-nums">
                {isDoubleRound ? '基礎 200 分 + 速度 ×2' : '基礎 100 分 + 剩餘秒數 × 10'}
              </span>
            </div>

            <h2 className="mt-3 text-lg sm:text-2xl font-bold text-white leading-relaxed text-balance">
              {currentQuestion.question}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {currentQuestion.options.map((optionText, idx) => {
              const isCorrect = idx === currentQuestion.correctIndex;
              const isPlayerPick = playerChoice === idx;
              const isAiPick = aiChoice === idx;

              let cardClasses =
                'bg-slate-950/80 border-slate-800 hover:border-teal-400/70 hover:bg-slate-900 text-slate-100';

              if (phase === 'ANSWERING') {
                if (isPlayerPick) {
                  cardClasses =
                    'bg-teal-950/75 border-teal-400 text-white shadow-[0_0_0_1px_rgba(45,212,191,0.45)]';
                } else if (playerChoice !== null) {
                  cardClasses = 'bg-slate-950/45 border-slate-800/80 text-slate-400';
                }
              } else {
                if (isCorrect) {
                  cardClasses =
                    'bg-emerald-950/75 border-emerald-400 text-emerald-50 shadow-[0_0_0_1px_rgba(16,185,129,0.5)]';
                } else if (isPlayerPick && !isCorrect) {
                  cardClasses =
                    'bg-rose-950/75 border-rose-400 text-rose-50 shadow-[0_0_0_1px_rgba(244,63,94,0.5)]';
                } else {
                  cardClasses = 'bg-slate-950/45 border-slate-800/80 text-slate-400';
                }
              }

              return (
                <button
                  key={`${currentQuestion.id}-opt-${idx}`}
                  type="button"
                  disabled={phase !== 'ANSWERING' || playerChoice !== null}
                  onClick={() => handleSelectOption(idx)}
                  className={`min-h-[68px] rounded-xl border p-4 text-left transition-all duration-150 flex items-center justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                    phase === 'ANSWERING' && playerChoice === null
                      ? 'cursor-pointer active:scale-[0.99]'
                      : 'cursor-default'
                  } ${cardClasses}`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`font-mono-nums text-sm font-bold w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        phase === 'REVEAL' && isCorrect
                          ? 'bg-emerald-500 text-slate-950'
                          : phase === 'REVEAL' && isPlayerPick && !isCorrect
                          ? 'bg-rose-500 text-white'
                          : isPlayerPick
                          ? 'bg-teal-400 text-slate-950'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {OPTION_LABELS[idx]}
                    </span>
                    <span className="text-sm sm:text-base font-medium leading-snug">
                      {optionText}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {phase === 'REVEAL' && isCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" aria-label="正確答案" />
                    )}
                    {phase === 'REVEAL' && isPlayerPick && !isCorrect && (
                      <XCircle className="w-5 h-5 text-rose-400" aria-label="答錯" />
                    )}
                    {phase === 'REVEAL' && (isPlayerPick || isAiPick) && (
                      <div className="flex flex-col items-end gap-1 text-[11px] font-mono-nums font-bold">
                        {isPlayerPick && (
                          <span className="text-teal-300 whitespace-nowrap">你選此項</span>
                        )}
                        {isAiPick && (
                          <span className="text-amber-300 whitespace-nowrap">老祖選此項</span>
                        )}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom Feedback Row */}
          <div className="pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-h-[44px]">
            {phase === 'ANSWERING' ? (
              <p className="text-xs sm:text-sm text-slate-400">
                {playerChoice !== null
                  ? `已鎖定選項 ${OPTION_LABELS[playerChoice]}（剩餘 ${playerRemainingSec.toFixed(1)} 秒），靜候老祖出招...`
                  : '請點選答案（支援鍵盤 1–4 或 A–D 快速出招）'}
              </p>
            ) : (
              <>
                <div className="text-xs sm:text-sm font-mono-nums flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span
                    className={
                      lastRoundSummary && lastRoundSummary.playerPts > 0
                        ? 'text-emerald-300 font-bold'
                        : 'text-rose-300 font-bold'
                    }
                  >
                    {lastRoundSummary && lastRoundSummary.playerPts > 0
                      ? `答對！你獲得 +${lastRoundSummary.playerPts} 分`
                      : '未得分（+0 分）'}
                  </span>
                  <span className="text-slate-500">·</span>
                  <span className="text-amber-300">
                    峰虛子獲得 +{lastRoundSummary?.aiPts ?? 0} 分
                  </span>
                  {aiChoice !== null && (
                    <>
                      <span className="text-slate-500">·</span>
                      <span className="text-slate-400">
                        老祖剩餘 {aiRemainingSec.toFixed(1)}s 作答
                      </span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleAdvanceRound}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-teal-400 hover:bg-teal-300 text-slate-950 font-bold text-xs sm:text-sm transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>{roundIndex + 1 < questions.length ? '下一題' : '查看論道結算'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
