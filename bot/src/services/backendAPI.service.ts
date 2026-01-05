import axios from "axios";
import { User, Log, Command, ExecuteCommandPayload, ExecuteCommandResponse } from "../types/backend.type";

const API_URL = process.env.BACKEND_URL || "http://backend:3001";

export const backendAPI = {
  // USERS
  getUsers: async (): Promise<User[]> => {
    const res = await axios.get<User[]>(`${API_URL}/users`);
    return res.data;
  },

  getUserById: async (id: string): Promise<User> => {
    const res = await axios.get<User>(`${API_URL}/users/${id}`);
    return res.data;
  },

  async findOrCreateUser(discordId: string, discordTag: string) {
    console.log("backendAPI.findOrCreateUser called with:", { discordId, discordTag });
    return axios.post(`${API_URL}/users/find-or-create`, {
      discordId,
      discordTag,
    });
  },

  // LOGS
  getLogs: async (): Promise<Log[]> => {
    const res = await axios.get<Log[]>(`${API_URL}/logs`);
    return res.data;
  },

  createLog: async (logData: Partial<Log>): Promise<Log> => {
    const res = await axios.post<Log>(`${API_URL}/logs`, logData);
    return res.data;
  },

  // COMMANDS
  createCommand: async (cmdData: Omit<Command, 'id'>): Promise<Command> => {
    const res = await axios.post<Command>(`${API_URL}/commands`, cmdData);
    return res.data;
  },

  getCommands: async (): Promise<Command[]> => {
    const res = await axios.get<Command[]>(`${API_URL}/commands`);
    return res.data;
  },

  executeCommand: async (
    payload: ExecuteCommandPayload
  ): Promise<ExecuteCommandResponse> => {
    const res = await axios.post<ExecuteCommandResponse>(
        `${API_URL}/commands/execute`,
        payload
    );

    return res.data;
 },
};