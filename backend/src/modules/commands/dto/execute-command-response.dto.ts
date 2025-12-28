export type CommandResponseType = 'success' | 'error' | 'warning' | 'info';

export class ExecuteCommandResponseDto {
  message!: string;
  type!: CommandResponseType;
}