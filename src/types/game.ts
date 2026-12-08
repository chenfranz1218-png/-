export type DifficultyId = 'beginner' | 'student' | 'boss';

export type GameScreen = 'TITLE_MENU' | 'PHOTO_BOOTH' | 'MATCHMAKING' | 'PLAYING' | 'RESULT';

export interface RankTier {
  level: number;
  title: string;
  minExp: number;
  badgeColor: string;
  accentHex: string;
  summary: string;
}

export interface DifficultyConfig {
  id: DifficultyId;
  label: string;
  subtitle: string;
  requiredLevel: number;
  expMultiplier: number;
  lossPenaltyExp: number;
  aiAccuracy: number;
  focusDescription: string;
}

export interface QuestionItem {
  id: string;
  difficulty: DifficultyId;
  chapterTag: string;
  topicGroup:
    | '計算機組織與數位表示'
    | '作業系統、網路與 CDN'
    | '演算法與資料庫設計'
    | '資訊安全與現代密碼學'
    | 'AI 與新興科技應用';
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface PlayerProgress {
  totalExp: number;
  streak: number;
  bestStreak: number;
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  soundEnabled: boolean;
  customAvatarDataUrl: string | null;
}

export interface MatchOpponent {
  name: string;
  level: number;
  rankTitle: string;
  tagline: string;
  avatarSrc: string;
  accuracy: number;
  minDelayMs: number;
  maxDelayMs: number;
}

export interface RoundRecord {
  roundNumber: number;
  isDouble: boolean;
  question: QuestionItem;
  playerChoice: number | null;
  playerRemainingSec: number;
  playerPoints: number;
  aiChoice: number | null;
  aiRemainingSec: number;
  aiPoints: number;
}

export interface MatchExpBreakdown {
  baseExp: number;
  resultBonus: number;
  streakBonus: number;
  multiplier: number;
  lossPenaltyExp: number;
  expDelta: number;
  outcome: 'WIN' | 'LOSE' | 'DRAW';
  previousTotalExp: number;
  newTotalExp: number;
  previousLevel: number;
  newLevel: number;
  newRankTitle: string;
  leveledUp: boolean;
  demoted: boolean;
}
