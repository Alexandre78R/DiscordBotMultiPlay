import { usersAPI } from "../services";

export type PaginatedHandler<T> = {
  fetchPage: (page: number, args: string[]) => Promise<{ data: T[]; meta: any }>;
  renderLine: (item: T, index: number) => string;
  titleKey: string;
  pageSize?: number;
};

export const paginatedCommands: Record<string, PaginatedHandler<any>> = {
  'list-users': {
    fetchPage: async (page: number, args: string[]) => {
      const res = await usersAPI.getUsersPaginated(page, 10);
      return {
        data: res.data,
        meta: res.meta,
      };
    },
    renderLine: (user: any) =>
      `ID: ${user.id} • Tag: ${user.tag ?? 'No tag'} • Name: ${user.name}`,
    titleKey: 'SUCCESS',
    pageSize: 10,
  },
};