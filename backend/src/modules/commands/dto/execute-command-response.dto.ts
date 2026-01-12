import { Paginated } from "../../users/paginated-users.type";

export type CommandResponseType = 'success' | 'error' | 'warning' | 'info';

export class ExecuteCommandResponseDto {
  message!: string;
  type!: CommandResponseType;
}

export interface ExecuteCommandPaginatedResponseDto<T> extends ExecuteCommandResponseDto {
  paginated: Paginated<T>;
}

export class ExecuteCommandDataResponseDto<T = any> extends ExecuteCommandResponseDto {
  data?: T;
}
