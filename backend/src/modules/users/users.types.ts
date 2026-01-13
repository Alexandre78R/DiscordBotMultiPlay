export interface UserStats {
  totalBattles: number;
  offenseWins: number;
  winrate: number;
  topOffenseMonsters: Array<{ name: string; count: number }>;
}
