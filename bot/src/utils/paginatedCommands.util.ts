// =====================================================
// FICHIER COMPLET - COPIE-COLLER DIRECT
// =====================================================

import { usersAPI } from "../services";
import { Paginated } from "../types/pagination.type";
import { ExecuteCommandPayload } from "../types/commands.type";
import { User } from "../types";

export type PaginatedHandler<T> = {
  fetchPage: (page: number) => Promise<Paginated<T>>;
  renderPage: (pageData: Paginated<T>, page: number) => string;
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
        renderPage: (pageData: Paginated<any>, page: number) =>
          pageData.data.length > 0
            ? pageData.data
                .map((user: any, i: number) => 
                  `${(page - 1) * 10 + i + 1}. ID: ${user.id} • Tag: ${user.tag ?? "No tag"} • Name: ${user.name}`
                )
                .join('\n')
            : 'Aucune utilisateur trouvé',
        titleKey: "SUCCESS",
        pageSize: 10,
      };

    case "mystats":
      return {
        fetchPage: async (page: number) => {
          const result: Paginated<any> = await usersAPI.getUserOffensesPaginated(dto.userId, page, 5);
          return result;
        },
        renderPage: (pageData: Paginated<any>, page: number) => {
          const labels: { victories: string; defeats: string; combats: string } = (pageData as any).renderLabels || { victories: 'V', defeats: 'D', combats: 'combats' };
          
          return pageData.data.length > 0
            ? pageData.data.map((offense: any, i: number) => {
                const total = offense.wins + offense.losses;
                const winrate = total > 0 ? ((offense.wins / total) * 100).toFixed(1) : "0.0";
                const num = (page - 1) * 5 + i + 1;
              return `**${i+1}.** ${offense.teamName} (${offense.wins}${labels.victories}/${offense.losses}${labels.defeats} ${winrate}% ${labels.combats})\n`;
              }).join('\n')
            : 'Aucune statistique trouvée';
        },
        titleKey: "SUCCESS",
        pageSize: 5,
      };

    case "userstats":
      const targetUsername: string = args?.[0];
      if (!targetUsername) return null;

      return {
        fetchPage: async (page: number) => {
          const targetUser: User = await usersAPI.getUserByTag(targetUsername, lang);
          if (!targetUser) throw new Error(`User ${targetUsername} not found`);
          return usersAPI.getUserOffensesPaginated(targetUser.discordId, page, 5, lang);
        },
        renderPage: (pageData: Paginated<any>, page: number) => {
          const labels: { victories: string; defeats: string; combats: string } = (pageData as any).renderLabels || { victories: 'W', defeats: 'L', combats: 'battles' };
          
          return pageData.data.length > 0
            ? pageData.data.map((offense: any, i: number) => {
                const total = offense.wins + offense.losses;
                const winrate = total > 0 ? ((offense.wins / total) * 100).toFixed(1) : "0.0";
                const num = (page - 1) * 5 + i + 1;
              return `**${i+1}.** ${offense.teamName} (${offense.wins}${labels.victories}/${offense.losses}${labels.defeats} ${winrate}% ${labels.combats})\n`;
              }).join('\n')
            : `Aucune statistique pour ${targetUsername}`;
        },
        titleKey: "SUCCESS",
        pageSize: 5,
      };

    default:
      return null;
  }
};
