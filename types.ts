export type VisualMode = 'CLASSIC' | 'MODERN' | 'LOWPOLY';

export type AvatarId = 'REX' | 'LUNA' | 'AXEL' | 'MIRA';

export type GameStage = 
  | 'SPLASH' 
  | 'LOGIN' 
  | 'MODE_SELECTION' 
  | 'VIDEO_INTRO' 
  | 'MATERIALS' 
  | 'OBJECTIVES' 
  | 'HOW_TO' 
  | 'AVATAR_SELECTION' 
  | 'GAMEPLAY' 
  | 'CUTSCENE'
  | 'MINIGAME'
  | 'LEVEL_COMPLETE'
  | 'LEVEL_BRIEFING'
  | 'GAME_OVER';

export interface Player {
  name: string;
  className: string;
  avatar: AvatarId | null;
  mode: VisualMode;
  ecoCoins: number;
  buildings: string[];
  badges: string[];
}

export type QuestionType = 'PG' | 'PGK' | 'TRUE_FALSE' | 'MATCHING';

export interface Question {
  id: string;
  text: string;
  visualization: string; // Description text (can be used as alt text)
  visualizationImage: string; // URL for the visual image
  correctFeedback?: string; // Context-aware success message
  wrongFeedback?: string; // Context-aware failure message
  type: QuestionType;
  options?: string[]; // For PG, PGK
  correctAnswer?: string | string[] | boolean; // For PG, PGK, TRUE_FALSE
  pairs?: { left: string; right: string }[]; // For MATCHING
}

export interface MinigameData {
  description: string;
  actionCommand: string;
  resultNarrative: string;
  bonusCoins: number;
  visualDescription: string;
  visualImage: string;
}

export interface Level {
  id: number;
  title: string;
  narrative: string;
  verse: string;
  questions: Question[];
  rewardCoins: number;
  rewardBuildings: string[];
  minigame?: MinigameData;
}