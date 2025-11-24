export enum Sender {
  USER = 'USER',
  GM = 'GM',
  SYSTEM = 'SYSTEM'
}

export interface Message {
  id: string;
  sender: Sender;
  text: string; // Can be text or an Image URL if it's an image message
  timestamp: number;
  type?: 'text' | 'image';
  metadata?: any;
}

export interface GameContext {
  worldName: string;
  characterName: string;
  characterDescription: string;
  loreContext?: string; // New field for extra world info
}

export enum AppState {
  SETUP = 'SETUP',
  PLAYING = 'PLAYING',
  ERROR = 'ERROR'
}

export interface Faction {
  name: string;
  value: number; // -100 to 100
  status: string; // Short status e.g., "Hostile"
  description: string;
}

export interface CharacterRelationship {
  name: string;
  value: number; // -100 to 100
  status: string;
  description: string;
}

export interface InventoryItem {
  name: string;
  quantity: number;
  description: string;
  type: 'Weapon' | 'Armor' | 'Consumable' | 'KeyItem' | 'Material';
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  status: 'Active' | 'Completed' | 'Failed';
}

export type CodexType = 'Person' | 'Place' | 'Lore' | 'Creature' | 'Artifact';

export interface CodexEntry {
  id: string;
  name: string;
  type: CodexType;
  description: string;
  isNew?: boolean; // Internal flag for UI highlighting
}

export type SkillType = 'Combat' | 'Magic' | 'Social' | 'Utility' | 'Knowledge';

export interface Skill {
  name: string;
  level: number; // 1 to 10
  progress: number; // 0 to 100
  type: SkillType;
  description: string;
}

export interface PlayerStats {
  health: { current: number; max: number };
  energy: { current: number; max: number; label: string };
  factions: Faction[];
  characters: CharacterRelationship[];
  skills: Skill[];
  inventory: InventoryItem[];
  quests: Quest[];
  codex: CodexEntry[];
}

export interface DiceRoll {
  reason: string;
  result: number; // 1-20
  modifier: number;
  difficultyClass: number; // DC
  isCritical: boolean;
  isFumble: boolean;
}

export interface GameResponse {
  narrative: string;
  stats: PlayerStats;
  notifications: string[];
  diceRoll?: DiceRoll; // Optional: If the GM decided a roll was needed
}

export type ImageSize = '1K' | '2K' | '4K';