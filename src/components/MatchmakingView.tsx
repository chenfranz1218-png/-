import { useEffect, useState } from 'react';
import { Swords } from 'lucide-react';
import { DIFFICULTY_CONFIGS } from '../data/ranks';
import type { DifficultyId, MatchOpponent, RankTier } from '../types/game';
import { AvatarFrame } from './AvatarFrame';

interface MatchmakingViewProps {
  playerRank: RankTier;
  playerAvatarSrc: string;
  opponent: MatchOpponent;
  difficulty: DifficultyId;
  onComplete: () => void;
}

export function MatchmakingView({
  playerRank,
  playerAvatarSrc,
  opponent,
  difficulty,
  onComplete,
}: MatchmakingViewProps) {
  const [phaseText, setPhaseText] = useState('正在開啟問道台靈脈陣法...');
  const [lockedIn, setLockedIn] = useState(false);

  useEffect(() => {
    const t1 = window.setTimeout(() => {
      setLockedIn(true);
      setPhaseText(`${opponent.name} 現身迎戰！`);
    }, 650);

    const t2 = window.setTimeout(() => {
      onComplete();
    }, 1500);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onComplete, opponent.name]);

  const diffConfig = DIFFICULTY_CONFIGS[difficulty];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-3xl xianxia-scroll-card rounded-2xl border border-teal-500/30 p-6 sm:p-10">
        <div className="text-center space-y-2">
          <p className="text-xs font-mono-nums text-teal-300">
            {diffConfig.label}試煉 · {diffConfig.expMultiplier}x EXP · 落敗 -{diffConfig.lossPenaltyExp} EXP
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            {phaseText}
          </h1>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-7 gap-6 items-center">
          {/* Player Side */}
          <div className="sm:col-span-3 rounded-xl bg-slate-950/80 border border-teal-400/40 p-5 text-center space-y-3">
            <div className="flex justify-center">
              <AvatarFrame
                src={playerAvatarSrc}
                alt="修士頭像"
                variant="player"
                shape="circle"
                className="w-20 h-20 ring-2 ring-teal-400/60"
              />
            </div>
            <div>
              <div className="text-xs font-mono-nums text-teal-300 font-bold">
                Lv.{playerRank.level}
              </div>
              <div className="font-display text-lg font-bold text-white mt-0.5">
                你（問道弟子）
              </div>
              <div className="text-xs text-slate-400 mt-1">{playerRank.title}</div>
            </div>
          </div>

          {/* VS Badge */}
          <div className="sm:col-span-1 flex flex-col items-center justify-center gap-2">
            <div className="w-12 h-12 rounded-full bg-amber-400/15 border border-amber-400/50 flex items-center justify-center text-amber-300">
              <Swords className="w-6 h-6" />
            </div>
            <span className="font-display text-sm font-extrabold tracking-widest text-amber-300">
              論道
            </span>
          </div>

          {/* Opponent Side: Master Fengxuzi */}
          <div
            className={`sm:col-span-3 rounded-xl p-5 text-center space-y-3 border transition-all duration-300 ${
              lockedIn
                ? 'bg-slate-950/85 border-amber-400/50 opacity-100 scale-100'
                : 'bg-slate-950/40 border-slate-800 opacity-60 scale-[0.98]'
            }`}
          >
            <div className="flex justify-center">
              <AvatarFrame
                src={opponent.avatarSrc}
                alt={opponent.name}
                variant="ai"
                shape="circle"
                halo={lockedIn}
                className="w-20 h-20"
              />
            </div>
            <div>
              <div className="text-xs font-mono-nums text-amber-300 font-bold">
                {lockedIn ? `Lv.${opponent.level} 境界壓制` : '召喚中'}
              </div>
              <div className="font-display text-lg font-bold text-white mt-0.5">
                {lockedIn ? opponent.name : '感應氣息中...'}
              </div>
              <div className="text-xs text-slate-400 mt-1">
                {lockedIn ? opponent.rankTitle : '正在推演陣法'}
              </div>
              {lockedIn && (
                <>
                  <p className="text-xs text-amber-200/80 mt-2 line-clamp-2 leading-relaxed">
                    「{opponent.tagline}」
                  </p>
                  <p className="text-[11px] font-mono-nums text-teal-300/90 mt-1.5">
                    精確率 {Math.round(opponent.accuracy * 100)}% · 出招{' '}
                    {(opponent.minDelayMs / 1000).toFixed(1)}–
                    {(opponent.maxDelayMs / 1000).toFixed(1)}s
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
