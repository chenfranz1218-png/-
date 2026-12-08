/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
import { BattleView } from './components/BattleView';
import { ConfirmResetModal } from './components/ConfirmResetModal';
import { LobbyView } from './components/LobbyView';
import { MatchmakingView } from './components/MatchmakingView';
import { PhotoBoothView } from './components/PhotoBoothView';
import { ResultView } from './components/ResultView';
import { selectMatchQuestions } from './data/questions';
import {
  DIFFICULTY_CONFIGS,
  calculateMatchExp,
  createMatchedOpponent,
  getRankForExp,
} from './data/ranks';
import type {
  DifficultyId,
  GameScreen,
  MatchExpBreakdown,
  MatchOpponent,
  PlayerProgress,
  QuestionItem,
  RoundRecord,
} from './types/game';
import { soundFx } from './utils/sound';
import {
  DEFAULT_PLAYER_AVATAR,
  loadProgress,
  resetProgressStorage,
  saveProgress,
} from './utils/storage';

function getHighestUnlockedDifficulty(
  level: number,
  preferred: DifficultyId
): DifficultyId {
  if (level >= DIFFICULTY_CONFIGS[preferred].requiredLevel) {
    return preferred;
  }
  if (level >= DIFFICULTY_CONFIGS.student.requiredLevel) {
    return 'student';
  }
  return 'beginner';
}

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyId>('beginner');
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const [sessionAvatarSrc, setSessionAvatarSrc] = useState<string>(
    () => loadProgress().customAvatarDataUrl ?? DEFAULT_PLAYER_AVATAR
  );

  const [matchQuestions, setMatchQuestions] = useState<QuestionItem[]>([]);
  const [matchOpponent, setMatchOpponent] = useState<MatchOpponent | null>(null);
  const [matchRecords, setMatchRecords] = useState<RoundRecord[]>([]);
  const [finalScores, setFinalScores] = useState<{ player: number; ai: number }>({
    player: 0,
    ai: 0,
  });
  const [expBreakdown, setExpBreakdown] = useState<MatchExpBreakdown | null>(null);
  const [lastPlayedDifficulty, setLastPlayedDifficulty] =
    useState<DifficultyId>('beginner');

  const currentRank = getRankForExp(progress.totalExp);

  const handleToggleSound = useCallback(() => {
    setProgress((prev) => {
      const next = { ...prev, soundEnabled: !prev.soundEnabled };
      saveProgress(next);
      if (next.soundEnabled) soundFx.click(true);
      return next;
    });
  }, []);

  const handleSelectDifficulty = useCallback(
    (diff: DifficultyId) => {
      const cfg = DIFFICULTY_CONFIGS[diff];
      if (currentRank.level < cfg.requiredLevel) return;
      soundFx.click(progress.soundEnabled);
      setSelectedDifficulty(diff);
    },
    [currentRank.level, progress.soundEnabled]
  );

  const launchMatchmaking = useCallback(
    (diff: DifficultyId) => {
      const rank = getRankForExp(progress.totalExp);
      const safeDiff = getHighestUnlockedDifficulty(rank.level, diff);
      const questions = selectMatchQuestions(safeDiff);
      const opponent = createMatchedOpponent(rank.level, safeDiff);

      soundFx.matchFound(progress.soundEnabled);
      setSelectedDifficulty(safeDiff);
      setLastPlayedDifficulty(safeDiff);
      setMatchQuestions(questions);
      setMatchOpponent(opponent);
      setMatchRecords([]);
      setFinalScores({ player: 0, ai: 0 });
      setExpBreakdown(null);
      setScreen('MATCHMAKING');
    },
    [progress.soundEnabled, progress.totalExp]
  );

  const handleOpenPhotoBooth = useCallback(() => {
    soundFx.click(progress.soundEnabled);
    setScreen('PHOTO_BOOTH');
  }, [progress.soundEnabled]);

  const handlePhotoCaptured = useCallback(
    (avatarDataUrl: string, persistToStorage: boolean) => {
      setSessionAvatarSrc(avatarDataUrl);
      if (persistToStorage) {
        setProgress((prev) => {
          const next = { ...prev, customAvatarDataUrl: avatarDataUrl };
          saveProgress(next);
          return next;
        });
      }
      launchMatchmaking(selectedDifficulty);
    },
    [launchMatchmaking, selectedDifficulty]
  );

  const handleSkipPhotoWithDefault = useCallback(() => {
    setSessionAvatarSrc(DEFAULT_PLAYER_AVATAR);
    launchMatchmaking(selectedDifficulty);
  }, [launchMatchmaking, selectedDifficulty]);

  const handleUseSavedAvatar = useCallback(() => {
    setSessionAvatarSrc(progress.customAvatarDataUrl ?? DEFAULT_PLAYER_AVATAR);
    launchMatchmaking(selectedDifficulty);
  }, [launchMatchmaking, progress.customAvatarDataUrl, selectedDifficulty]);

  const handleMatchmakingComplete = useCallback(() => {
    setScreen('PLAYING');
  }, []);

  const handleFinishMatch = useCallback(
    (records: RoundRecord[], playerScore: number, aiScore: number) => {
      const breakdown = calculateMatchExp({
        playerScore,
        aiScore,
        previousTotalExp: progress.totalExp,
        previousStreak: progress.streak,
        difficulty: lastPlayedDifficulty,
      });

      const nextStreak = breakdown.outcome === 'WIN' ? progress.streak + 1 : 0;
      const updatedProgress: PlayerProgress = {
        ...progress,
        totalExp: breakdown.newTotalExp,
        streak: nextStreak,
        bestStreak: Math.max(progress.bestStreak, nextStreak),
        matchesPlayed: progress.matchesPlayed + 1,
        wins: progress.wins + (breakdown.outcome === 'WIN' ? 1 : 0),
        draws: progress.draws + (breakdown.outcome === 'DRAW' ? 1 : 0),
        losses: progress.losses + (breakdown.outcome === 'LOSE' ? 1 : 0),
      };

      saveProgress(updatedProgress);
      setProgress(updatedProgress);

      // If demoted below current difficulty's requirement, automatically lock & clamp difficulty
      const safeNextDifficulty = getHighestUnlockedDifficulty(
        breakdown.newLevel,
        lastPlayedDifficulty
      );
      setSelectedDifficulty(safeNextDifficulty);

      setMatchRecords(records);
      setFinalScores({ player: playerScore, ai: aiScore });
      setExpBreakdown(breakdown);
      setScreen('RESULT');
    },
    [lastPlayedDifficulty, progress]
  );

  const handleConfirmReset = useCallback(() => {
    const fresh = resetProgressStorage();
    setProgress(fresh);
    setSessionAvatarSrc(DEFAULT_PLAYER_AVATAR);
    setSelectedDifficulty('beginner');
    setResetModalOpen(false);
  }, []);

  return (
    <div className="tech-grid-bg min-h-screen text-slate-100">
      {screen === 'TITLE_MENU' && (
        <LobbyView
          progress={progress}
          playerAvatarSrc={sessionAvatarSrc}
          selectedDifficulty={selectedDifficulty}
          onSelectDifficulty={handleSelectDifficulty}
          onStartMatch={handleOpenPhotoBooth}
          onToggleSound={handleToggleSound}
          onOpenResetModal={() => {
            soundFx.click(progress.soundEnabled);
            setResetModalOpen(true);
          }}
        />
      )}

      {screen === 'PHOTO_BOOTH' && (
        <PhotoBoothView
          savedAvatarDataUrl={progress.customAvatarDataUrl}
          soundEnabled={progress.soundEnabled}
          onCaptureComplete={handlePhotoCaptured}
          onSkipWithDefault={handleSkipPhotoWithDefault}
          onUseSavedAvatar={handleUseSavedAvatar}
          onBackToLobby={() => setScreen('TITLE_MENU')}
        />
      )}

      {screen === 'MATCHMAKING' && matchOpponent && (
        <MatchmakingView
          playerRank={currentRank}
          playerAvatarSrc={sessionAvatarSrc}
          opponent={matchOpponent}
          difficulty={lastPlayedDifficulty}
          onComplete={handleMatchmakingComplete}
        />
      )}

      {screen === 'PLAYING' && matchOpponent && matchQuestions.length > 0 && (
        <BattleView
          questions={matchQuestions}
          difficulty={lastPlayedDifficulty}
          playerRank={currentRank}
          playerAvatarSrc={sessionAvatarSrc}
          opponent={matchOpponent}
          soundEnabled={progress.soundEnabled}
          onToggleSound={handleToggleSound}
          onFinishMatch={handleFinishMatch}
          onExitToLobby={() => setScreen('TITLE_MENU')}
        />
      )}

      {screen === 'RESULT' && matchOpponent && expBreakdown && (
        <ResultView
          records={matchRecords}
          playerScore={finalScores.player}
          aiScore={finalScores.ai}
          playerAvatarSrc={sessionAvatarSrc}
          opponent={matchOpponent}
          difficulty={lastPlayedDifficulty}
          nextPlayableDifficulty={selectedDifficulty}
          expBreakdown={expBreakdown}
          soundEnabled={progress.soundEnabled}
          onPlayAgain={() => launchMatchmaking(selectedDifficulty)}
          onRetakeAvatar={handleOpenPhotoBooth}
          onBackToLobby={() => {
            soundFx.click(progress.soundEnabled);
            setScreen('TITLE_MENU');
          }}
        />
      )}

      <ConfirmResetModal
        open={resetModalOpen}
        onCancel={() => setResetModalOpen(false)}
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}
