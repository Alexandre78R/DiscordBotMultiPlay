import { Paginated } from './pagination.type';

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
  isActive: boolean;
}

export interface ExecuteCommandPayload {
  name: string;
  args: string[];
  userId: string;            // ID Discord
  guildId?: string;          // ID serveur si message dans une guild
  authorInfo: AuthorInfo;    // infos complètes sur l'auteur du message
  lang?: string;            // langue préférée (ex: 'en', 'fr')
}

export interface AuthorInfo {
  id: string;
  username: string;
  discriminator: string;
  tag: string;
  bot: boolean;
  avatarUrl: string;
  roles: RoleInfo[];
}

export interface RoleInfo {
  id: string;
  name: string;
  color: number;
  hexColor: string;
  managed: boolean;
}

export type ExecuteCommandResponse = {
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
};

export interface ExecuteCommandPaginatedResponse<T> extends ExecuteCommandResponse {
  paginated: Paginated<T>;
}