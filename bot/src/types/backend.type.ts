export interface User {
  id: string;
  name: string;
  email?: string;
}

export interface Log {
  id: number;
  userId: string;
  action: string;
  createdAt: string;
}

export interface Command {
  id: number;
  name: string;
  description: string;
}

export interface ExecuteCommandPayload {
  name: string;
  args: string[];
  userId: string;
  guildId?: string;
}

export interface ExecuteCommandResponse {
  reply: string;
}