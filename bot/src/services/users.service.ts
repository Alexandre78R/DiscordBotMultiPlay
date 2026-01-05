import axios from "axios";
import { User } from "../types/users.type";
import { Paginated } from "../types/pagination.type";

const API_URL = process.env.BACKEND_URL || "http://backend:3001";

export const usersAPI = {
  getUsers: async (): Promise<User[]> => {
    const res = await axios.get<User[]>(`${API_URL}/users`);
    return res.data;
  },

  getUserById: async (id: string): Promise<User> => {
    const res = await axios.get<User>(`${API_URL}/users/${id}`);
    return res.data;
  },

  getUsersPaginated: async (page: number = 1, limit: number = 20, search?: string): Promise<Paginated<User>> => {
    const res = await axios.get<Paginated<User>>(`${API_URL}/users/paginated`, {
      params: { page, limit, search },
    });
    return res.data;
  },

  findOrCreateUser: async (discordId: string, discordTag: string) => {
    console.log("usersAPI.findOrCreateUser called with:", { discordId, discordTag });
    return axios.post(`${API_URL}/users/find-or-create`, { discordId, discordTag });
  },
};