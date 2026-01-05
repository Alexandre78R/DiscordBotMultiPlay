import { Message, ChatInputCommandInteraction, User } from 'discord.js';

export type Target = Message | ChatInputCommandInteraction;

export const getTargetUser: (target: Target) => User = (target: Target): User =>
  target instanceof Message ? target.author : target.user;

export const getTargetUserId: (target: Target) => string = (target: Target): string =>
  getTargetUser(target).id;