export interface BattleView {
  id: number;
  result: boolean;
  createdAt: Date;

  offense: string[];
  defense: string[];
}