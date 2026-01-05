import axios from "axios";
import { Command, ExecuteCommandPayload, ExecuteCommandResponse } from "../types/commands.type";

const API_URL = process.env.BACKEND_URL || "http://backend:3001";

export const commandsAPI = {
  getCommands: async (): Promise<Command[]> => {
    const res = await axios.get<Command[]>(`${API_URL}/commands`);
    return res.data;
  },

  createCommand: async (cmdData: Omit<Command, 'id'>): Promise<Command> => {
    const res = await axios.post<Command>(`${API_URL}/commands`, cmdData);
    return res.data;
  },

  executeCommand: async (payload: ExecuteCommandPayload): Promise<ExecuteCommandResponse> => {
    const res = await axios.post<ExecuteCommandResponse>(
      `${API_URL}/commands/execute`,
      payload
    );
    return res.data;
  },
};