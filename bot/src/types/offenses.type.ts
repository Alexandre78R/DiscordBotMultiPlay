import { Paginated } from "./pagination.type";

export interface Offense {
  teamName: string;
  wins: number;
  losses: number;
}

export type PaginatedOffenses = Paginated<Offense>;