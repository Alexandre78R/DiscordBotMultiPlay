export interface MyContribStatsDto {
  user: {
    id: number;
    tag: string | null;
  };
  stats: {
    victories: number;
    defeats: number;
    combats: number;
    winrate?: number; // optionnel, utile si tu veux calculer winrate %
  };
  offenses: MyContribOffenseDto[];
}

export interface MyContribOffenseDto {
  id: number;
  name: string;         // Nom de l’offense / équipe
  description: string;  // Optionnel : tu peux remplir avec lead+second+third
  date: Date;           // Date du combat / offense
  type: 'victory' | 'defeat';
}