import { Injectable } from '@nestjs/common';
import { CommandHandler, TranslateFn } from './command-handler.interface';
import { ExecuteCommandDto } from '../dto/excute-command.dto';
import { ExecuteCommandDataResponseDto, CommandResponseType } from '../dto/execute-command-response.dto';
import { TeamsService } from '../../teams/teams.service';
import { FindTeamParserMiddleware } from '../../teams/middlewares/findteam-parser.middleware';

@Injectable()
export class FindTeamHandler implements CommandHandler {
  constructor(
    private readonly teamsService: TeamsService,
    private readonly parser: FindTeamParserMiddleware
  ) {}

  meta = {
    name: 'findteam',
    description: 'commands.findteam.description',
    isActive: true,
    roleLevels: ['member', 'mod', 'admin'],
  };

  async execute(dto: ExecuteCommandDto, t: TranslateFn): Promise<ExecuteCommandDataResponseDto> {
    try {
      // 1️⃣ Afficher l'aide si demandé
      if (dto.args[0]?.toLowerCase() === 'help') {
        return { 
          message: t('commands.findteam.help_message'), 
          type: 'info' as CommandResponseType 
        };
      }

      // 2️⃣ Parser les arguments
      const { side, monsters } = this.parser.parse(dto.args, t);

      // 3️⃣ Déléguer toute la logique métier au service
      const formattedResults = await this.teamsService.findAndFormatTeams(side, monsters, t);

      // 4️⃣ Retourner la réponse avec le bon type
      return { 
        message: formattedResults.message, 
        type: formattedResults.type as CommandResponseType,
        data: formattedResults.results,
      };

    } catch (err: unknown) {
      console.error('❌ FindTeam Error:', err);
      return { 
        message: err instanceof Error ? err.message : t('common.error'), 
        type: 'error' as CommandResponseType 
      };
    }
  }
}