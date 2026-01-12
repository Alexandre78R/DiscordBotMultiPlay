export type SideType = 'off' | 'def';

export interface ParsedFindTeam {
  side: SideType;
  monsters: string[];
}

export interface FindTeamResult {
  teamNames: string[];
  winrate: number;
  matchesPlayed: number;
  topPlayers: string[];
}

export type TeamResultType = 'success' | 'info' | 'error' | 'warning';

export interface FormattedTeamResults {
  hasResults: boolean;
  message: string;
  type: TeamResultType;
  results: FindTeamResult[];
  metadata?: {
    side: string;
    searchedMonsters: string;
    totalResults: number;
  };
}