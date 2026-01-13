// paginatedCommands.util.ts
import { usersAPI } from "../services";
import { Paginated } from "../types/pagination.type";
import { ExecuteCommandPayload } from "../types/commands.type";

export type PaginatedHandler<T> = {
  fetchPage: (page: number) => Promise<Paginated<T>>;
  renderLine: (item: T, index: number) => string;
  titleKey: string;
  pageSize?: number;
};

export const getPaginatedHandler = (
  commandName: string,
  dto: ExecuteCommandPayload,
  lang: string
): PaginatedHandler<any> | null => {
  const args = dto.args;

  switch (commandName) {
    case "list-users":
      return {
        fetchPage: async (page: number) => usersAPI.getUsersPaginated(page, 10),
        renderLine: (user: any) =>
          `ID: ${user.id} • Tag: ${user.tag ?? "No tag"} • Name: ${user.name}`,
        titleKey: "SUCCESS",
        pageSize: 10,
      };

    case "mystats":
      return {
        fetchPage: async (page: number) => {
          console.log(`🔍 Fetching page ${page} with limit 5`);
          const result = await usersAPI.getUserOffensesPaginated(dto.userId, page, 5);
          console.log(`✅ Received:`, {
            dataLength: result.data.length,
            total: result.meta.total,
            totalPages: result.meta.totalPages
          });
          return result;
        },
        renderLine: (offense: any, index: number) => {
          const total = offense.wins + offense.losses;
          const winrate = total > 0 ? ((offense.wins / total) * 100).toFixed(1) : "0.0";
          return `**${offense.teamName}**: ${winrate}% (${offense.wins}V/${offense.losses}D - ${total} combats)`;
        },
        titleKey: "commands.mystats.title",
        pageSize: 5, // ← Réduire à 5 pour forcer plusieurs pages
      };

    default:
      return null;
  }
};