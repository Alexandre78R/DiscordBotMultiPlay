import dotenv from 'dotenv';

dotenv.config();

export const config = {
	DISCORD_TOKEN: process.env.DISCORD_TOKEN ?? '',
	COMMAND_PREFIX: process.env.COMMAND_PREFIX ?? '!',
};