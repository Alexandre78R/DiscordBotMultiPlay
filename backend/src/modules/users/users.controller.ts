import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { UsersService } from './users.service';
import { UserDTO } from './dto/user.dto';
import { User } from '../../../prisma/generated/prisma';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('find-or-create')
  async findOrCreate(@Body() body: UserDTO): Promise<User> {
    const { discordId, discordTag }: UserDTO = body;

    console.log(
      `Received find-or-create request for Discord ID: ${discordId}, Tag: ${discordTag}`,
    );

    const user: User = await this.usersService.findOrCreateUser(
      discordId,
      discordTag ?? '',
    );

    return user;
  }
}