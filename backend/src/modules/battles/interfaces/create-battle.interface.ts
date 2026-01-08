export interface CreateBattlePayload {
  discordId: string;
  offense: string[];
  defense: string[];
  result: boolean;
}