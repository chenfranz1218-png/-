import type { PlayerProgress } from '../types/game';

const STORAGE_KEY = 'cs_quiz_king_progress_v1';

export const DEFAULT_PLAYER_AVATAR = `${import.meta.env.BASE_URL}src/assets/images/player_avatar_coder_1796726329001.jpg`;

export const DEFAULT_PROGRESS: PlayerProgress = {
  totalExp: 0,
  streak: 0,
  bestStreak: 0,
  matchesPlayed: 0,
  wins: 0,
  draws: 0,
  losses: 0,
  soundEnabled: true,
  customAvatarDataUrl: null,
};

export function loadProgress(): PlayerProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      totalExp: typeof parsed.totalExp === 'number' && parsed.totalExp >= 0 ? parsed.totalExp : 0,
      streak: typeof parsed.streak === 'number' && parsed.streak >= 0 ? parsed.streak : 0,
      bestStreak: typeof parsed.bestStreak === 'number' && parsed.bestStreak >= 0 ? parsed.bestStreak : 0,
      matchesPlayed: typeof parsed.matchesPlayed === 'number' && parsed.matchesPlayed >= 0 ? parsed.matchesPlayed : 0,
      wins: typeof parsed.wins === 'number' && parsed.wins >= 0 ? parsed.wins : 0,
      draws: typeof parsed.draws === 'number' && parsed.draws >= 0 ? parsed.draws : 0,
      losses: typeof parsed.losses === 'number' && parsed.losses >= 0 ? parsed.losses : 0,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      customAvatarDataUrl:
        typeof parsed.customAvatarDataUrl === 'string' &&
        parsed.customAvatarDataUrl.startsWith('data:image/')
          ? parsed.customAvatarDataUrl
          : null,
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private mode errors gracefully
  }
}

export function resetProgressStorage(): PlayerProgress {
  const fresh = { ...DEFAULT_PROGRESS };
  saveProgress(fresh);
  return fresh;
}
