import { Controller, Get, Query } from '@nestjs/common';
import { TeamsService } from './teams.service';
import { FindTeamParserMiddleware } from './middlewares/findteam-parser.middleware';

@Controller('teams')
export class TeamsController {
  constructor(
    private readonly teamsService: TeamsService,
    private readonly parser: FindTeamParserMiddleware,
  ) {}

// Option Actuelle
//   /teams/find?side=off&monsters="Homunculus Dark" "Homunculus Dark" "Homunculus Dark"

// ou

// /teams/find?side=off&monsters=%22Homunculus%20Dark%22%20%22Homunculus%20Dark%22%20%22Homunculus%20Dark%22

// Option 2 (plus simple à utiliser côté client, mais plus compliqué à parser côté serveur) :

// Accepter tableau :

// /teams/find?side=off&monsters=Homunculus Dark&monsters=Homunculus Dark&monsters=Homunculus Dark

// et faire :

// @Query('monsters') monstersRaw: string[]

// puis :

// const args = [side, '-', monstersRaw.map(m => `"${m}"`).join(' ')];
  @Get('find')
  async find(
    @Query('side') side: 'off' | 'def',
    @Query('monsters') monstersRaw: string,
  ) {
    const fakeTranslate = (k: string) => k;

    // ✅ EXACTEMENT comme Discord
    const args = [side, '-', monstersRaw];

    const { side: parsedSide, monsters } =
      this.parser.parse(args, fakeTranslate);

    return this.teamsService.findAndFormatTeams(
      parsedSide,
      monsters,
      fakeTranslate,
    );
  }
}