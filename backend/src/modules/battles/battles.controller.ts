import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { BattlesService } from './battles.service';
import { CreateBattleDto } from './dto/create-battle.dto';
import { CreateBattlePayload } from './interfaces/create-battle.interface';

@Controller('battles')
export class BattlesController {
  constructor(private readonly battlesService: BattlesService) {}

  @Post()
  async create(@Body() dto: CreateBattleDto) {
    const payload: CreateBattlePayload = dto;

    const t: (key: string) => string = (key: string) => key;

    return this.battlesService.createBattle(
      payload.discordId,
      payload.offense,
      payload.defense,
      payload.result,
      t,
    );
  }

  @Get('user/:discordId')
  async getByUser(@Param('discordId') discordId: string) {
    return this.battlesService.getUserBattles(discordId);
  }
}