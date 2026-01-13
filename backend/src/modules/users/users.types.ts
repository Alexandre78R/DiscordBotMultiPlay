export interface UserStats {
  totalBattles: number;
  offenseWins: number;
  winrate: number;
  topOffenses: Array<{
    teamName: string;
    wins: number;
    losses: number;
  }>;
}
