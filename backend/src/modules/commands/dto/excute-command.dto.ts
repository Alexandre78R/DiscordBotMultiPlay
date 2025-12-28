export class ExecuteCommandDto {
  name!: string;
  args!: string[];
  userId!: string;
  guildId?: string;
}