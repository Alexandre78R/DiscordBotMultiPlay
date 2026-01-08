import { Injectable } from "@nestjs/common";
import { CommandHandler, TranslateFn } from "../handlers/command-handler.interface";
import { BattlesService } from "../../battles/battles.service";
import { OffenseParserMiddleware } from "../middlewares/offense-parser.middleware";
import { BattleValidatorMiddleware } from "../middlewares/battle-validator.middleware";
import { ExecuteCommandDto } from "../dto/excute-command.dto";
import { ExecuteCommandResponseDto, CommandResponseType } from "../dto/execute-command-response.dto";

@Injectable()
export default class OffenseHandler implements CommandHandler {
  constructor(
    private readonly battlesService: BattlesService,
    private readonly parser: OffenseParserMiddleware,
    private readonly validator: BattleValidatorMiddleware
  ) {}
    meta = {
        name: 'offense',
        description: 'commands.offense.description',
        isActive: true,
        roleLevels : ["member", "mod", "admin"]
    };

  async execute(dto: ExecuteCommandDto, t: TranslateFn): Promise<ExecuteCommandResponseDto> {
    try {

      if (dto.args[0]?.toLowerCase() === 'help') {
        return {
          message: t('commands.offense.help_message'),
          type: 'info' as CommandResponseType,
        };
      }

      // 1️⃣ Parser les arguments
      const { offense, defense, result } = this.parser.parse(dto, t);

      // 2️⃣ Valider les monstres
      await this.validator.validateMonsters([...offense, ...defense], t);

      // 3️⃣ Créer la bataille
      await this.battlesService.createBattle(dto.userId, offense, defense, result, t);

      return {
        message: t('commands.offense.saved'),
        type: 'success' as CommandResponseType,
      };
    } catch (err: unknown) {
      return {
        message: err instanceof Error ? err.message : 'Unknown error',
        type: 'error' as CommandResponseType,
      };
    }
  }
}