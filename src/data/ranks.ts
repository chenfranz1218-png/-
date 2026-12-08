import type {
  DifficultyConfig,
  DifficultyId,
  MatchExpBreakdown,
  MatchOpponent,
  RankTier,
} from '../types/game';

/**
 * 資工宗老祖峰虛子專屬頭像常數：
 * 如欲替換為自訂圖片，可直接將下方字串改為 Base64 Data URI（如 "data:image/png;base64,..."）或圖片路徑。
 */
export const MASTER_AVATAR_SRC = `${import.meta.env.BASE_URL}src/assets/images/master_fengxuzi_avatar_1796729047545.jpg`;

export const XIANXIA_CREST_SRC = `${import.meta.env.BASE_URL}src/assets/images/xianxia_tech_crest_1796729047953.jpg`;

export const MASTER_OPPONENT_NAME = '資工宗老祖峰虛子';

export const RANK_TIERS: RankTier[] = [
  {
    level: 1,
    title: 'Bit 鍊氣弟子',
    minExp: 0,
    badgeColor: 'text-slate-200 border-slate-500/40 bg-slate-800/70',
    accentHex: '#94A3B8',
    summary: '初窺 0 與 1 玄機，踏入電子靈脈修行之道',
  },
  {
    level: 2,
    title: 'Byte 築基修士',
    minExp: 200,
    badgeColor: 'text-teal-200 border-teal-400/40 bg-teal-950/60',
    accentHex: '#2DD4BF',
    summary: '凝練八位元道基，解鎖「資工系學生」試煉',
  },
  {
    level: 3,
    title: '迴圈金丹宗師',
    minExp: 500,
    badgeColor: 'text-emerald-200 border-emerald-400/40 bg-emerald-950/60',
    accentHex: '#10B981',
    summary: '御使遞迴與網路七層陣法，心法日臻圓融',
  },
  {
    level: 4,
    title: '記憶體元嬰尊者',
    minExp: 900,
    badgeColor: 'text-sky-200 border-sky-400/40 bg-sky-950/60',
    accentHex: '#38BDF8',
    summary: '神識直入分頁與排程核心，解鎖「魔王級」試煉',
  },
  {
    level: 5,
    title: '演算法化神大能',
    minExp: 1400,
    badgeColor: 'text-violet-200 border-violet-400/40 bg-violet-950/60',
    accentHex: '#A78BFA',
    summary: '洞徹漸近複雜度、正規化與非對稱靈鑰玄奧',
  },
  {
    level: 6,
    title: '架構渡劫散仙',
    minExp: 2000,
    badgeColor: 'text-amber-200 border-amber-400/40 bg-amber-950/60',
    accentHex: '#F59E0B',
    summary: '縱覽零信任結界、CDN 邊緣靈陣與分散式星圖',
  },
  {
    level: 7,
    title: '圖靈證道飛昇仙尊',
    minExp: 3000,
    badgeColor: 'text-yellow-200 border-yellow-400/50 bg-yellow-950/60',
    accentHex: '#FACC15',
    summary: '橫貫傳統計概、生成式 AI 與後量子大道的絕巔存在',
  },
];

export const DIFFICULTY_CONFIGS: Record<DifficultyId, DifficultyConfig> = {
  beginner: {
    id: 'beginner',
    label: '初學者',
    subtitle: '入門問道・觀念定義與名詞辨識',
    requiredLevel: 1,
    expMultiplier: 1,
    lossPenaltyExp: 40,
    aiAccuracy: 0.6,
    focusDescription: '優先抽取計算機基本組織、數位表示常識與 AI / 區塊鏈等新興名詞辨識題。（落敗扣 40 EXP）',
  },
  student: {
    id: 'student',
    label: '資工系學生',
    subtitle: '內門論劍・核心原理與系統機制',
    requiredLevel: 2,
    expMultiplier: 1.5,
    lossPenaltyExp: 80,
    aiAccuracy: 0.8,
    focusDescription: '混合 OS 排程、網路模型與 CDN、ER 正規化、演算法效率及加密協定題。（落敗扣 80 EXP）',
  },
  boss: {
    id: 'boss',
    label: '魔王級',
    subtitle: '天劫試煉・跨單元細節與易混淆觀念',
    requiredLevel: 4,
    expMultiplier: 2,
    lossPenaltyExp: 120,
    aiAccuracy: 0.95,
    focusDescription: '聚焦密碼學與零信任架構細節、後量子密碼學、系統效能與跨章節綜合題。（落敗扣 120 EXP）',
  },
};

export function getRankForExp(totalExp: number): RankTier {
  const safeExp = Math.max(0, totalExp);
  let current = RANK_TIERS[0];
  for (const tier of RANK_TIERS) {
    if (safeExp >= tier.minExp) {
      current = tier;
    }
  }
  return current;
}

export function getNextRankTier(level: number): RankTier | null {
  return RANK_TIERS.find((t) => t.level === level + 1) ?? null;
}

export function getExpProgressInLevel(totalExp: number): {
  currentTier: RankTier;
  nextTier: RankTier | null;
  expIntoLevel: number;
  expRequiredForNext: number | null;
  progressPercent: number;
} {
  const safeExp = Math.max(0, totalExp);
  const currentTier = getRankForExp(safeExp);
  const nextTier = getNextRankTier(currentTier.level);
  if (!nextTier) {
    return {
      currentTier,
      nextTier: null,
      expIntoLevel: safeExp - currentTier.minExp,
      expRequiredForNext: null,
      progressPercent: 100,
    };
  }
  const span = nextTier.minExp - currentTier.minExp;
  const gained = Math.max(0, safeExp - currentTier.minExp);
  const pct = Math.min(100, Math.round((gained / span) * 100));
  return {
    currentTier,
    nextTier,
    expIntoLevel: gained,
    expRequiredForNext: span,
    progressPercent: pct,
  };
}

export function getScaledAiStats(
  playerLevel: number,
  difficulty: DifficultyId
): { accuracy: number; minDelayMs: number; maxDelayMs: number } {
  const clampedLevel = Math.max(1, Math.min(7, playerLevel));

  // 基礎 55% + 每升 1 級增加約 5.5%，再依難度微調，最高上限 93%
  const difficultyAccOffset =
    difficulty === 'beginner' ? -0.02 : difficulty === 'student' ? 0.05 : 0.11;
  const rawAccuracy = 0.55 + (clampedLevel - 1) * 0.055 + difficultyAccOffset;
  const accuracy = Math.max(0.52, Math.min(0.93, Number(rawAccuracy.toFixed(2))));

  // 回答時間隨等級由 [5.5s ~ 9.0s] 縮短至高階 [2.0s ~ 5.2s]
  const levelProgress = (clampedLevel - 1) / 6;
  const difficultySpeedShift =
    difficulty === 'beginner' ? 200 : difficulty === 'student' ? -200 : -450;

  const minDelayMs = Math.max(
    1800,
    Math.round(5500 - levelProgress * 3100 + difficultySpeedShift)
  );
  const maxDelayMs = Math.max(
    minDelayMs + 1600,
    Math.round(9000 - levelProgress * 3600 + difficultySpeedShift)
  );

  return { accuracy, minDelayMs, maxDelayMs };
}

const MASTER_TAGLINES_BY_DIFFICULTY: Record<DifficultyId, string[]> = {
  beginner: [
    '小友既入資工宗門，便先接老夫三成靈力一試！',
    '根基未穩切莫急躁，看清二進位與邏輯閘本源。',
  ],
  student: [
    '能踏入內門論劍台，倒有幾分修為，老祖要認真了。',
    '演算法與協定陣法變化萬千，且看你如何拆解！',
  ],
  boss: [
    '敢向老祖發起天劫試煉？準備迎接後量子與零信任威壓吧！',
    '念頭通達方能破局，老夫神識已鎖定每一道題眼。',
  ],
};

export function createMatchedOpponent(
  playerLevel: number,
  difficulty: DifficultyId
): MatchOpponent {
  const targetOffset =
    difficulty === 'boss' ? 1 : difficulty === 'student' ? 0 : Math.random() < 0.5 ? 0 : 0;
  const opponentLevel = Math.max(1, Math.min(7, playerLevel + targetOffset));
  const tier = RANK_TIERS.find((t) => t.level === opponentLevel) ?? RANK_TIERS[0];
  const aiStats = getScaledAiStats(playerLevel, difficulty);

  const taglines = MASTER_TAGLINES_BY_DIFFICULTY[difficulty];
  const tagline = taglines[Math.floor(Math.random() * taglines.length)];

  return {
    name: MASTER_OPPONENT_NAME,
    level: opponentLevel,
    rankTitle: tier.title,
    tagline,
    avatarSrc: MASTER_AVATAR_SRC,
    accuracy: aiStats.accuracy,
    minDelayMs: aiStats.minDelayMs,
    maxDelayMs: aiStats.maxDelayMs,
  };
}

export function calculateMatchExp(params: {
  playerScore: number;
  aiScore: number;
  previousTotalExp: number;
  previousStreak: number;
  difficulty: DifficultyId;
}): MatchExpBreakdown {
  const { playerScore, aiScore, previousTotalExp, previousStreak, difficulty } = params;
  const config = DIFFICULTY_CONFIGS[difficulty];
  const outcome: 'WIN' | 'LOSE' | 'DRAW' =
    playerScore > aiScore ? 'WIN' : playerScore < aiScore ? 'LOSE' : 'DRAW';

  let baseExp = 0;
  let resultBonus = 0;
  let streakBonus = 0;
  let newTotalExp = previousTotalExp;

  if (outcome === 'WIN') {
    baseExp = Math.max(30, Math.round(playerScore * 0.12) + 35);
    resultBonus = 65;
    const newStreak = previousStreak + 1;
    streakBonus = Math.min(newStreak, 5) * 15;
    const gained = Math.round((baseExp + resultBonus + streakBonus) * config.expMultiplier);
    newTotalExp = previousTotalExp + gained;
  } else if (outcome === 'DRAW') {
    newTotalExp = previousTotalExp;
  } else {
    // 落敗依難度扣分（初學 -40、學生 -80、魔王 -120），最低保護下限為 0
    newTotalExp = Math.max(0, previousTotalExp - config.lossPenaltyExp);
  }

  const expDelta = newTotalExp - previousTotalExp;
  const prevRank = getRankForExp(previousTotalExp);
  const nextRank = getRankForExp(newTotalExp);

  return {
    baseExp,
    resultBonus,
    streakBonus,
    multiplier: config.expMultiplier,
    lossPenaltyExp: outcome === 'LOSE' ? config.lossPenaltyExp : 0,
    expDelta,
    outcome,
    previousTotalExp,
    newTotalExp,
    previousLevel: prevRank.level,
    newLevel: nextRank.level,
    newRankTitle: nextRank.title,
    leveledUp: nextRank.level > prevRank.level,
    demoted: nextRank.level < prevRank.level,
  };
}
