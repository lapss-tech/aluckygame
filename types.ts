
export enum GameState {
  IDLE = 'IDLE',
  INITIALIZED = 'INITIALIZED', // After 'Start', before 'Roll'
  SPINNING = 'SPINNING',
  GAME_OVER = 'GAME_OVER'
}

export interface GameStats {
  balance: number;
  currentBet: number;
  specialPoints: number;
  multiplier: number;
  winningNumbers: number[];
  lastResult: number | null;
  roundsPlayed: number;
}
