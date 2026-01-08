import { Injectable } from '@nestjs/common';
import { CommandHandler } from '../../commands/handlers/command-handler.interface';
import { ExecuteCommandDto } from '../../commands/dto/excute-command.dto';
import {
  ExecuteCommandPaginatedResponseDto
} from '../../commands/dto/execute-command-response.dto';
import { Paginated } from '../../users/paginated-users.type';
import { UsersService } from '../../users/users.service';
import { User as PrismaUser } from '@prisma/client';

@Injectable()
export default class ListUsersHandler implements CommandHandler {
  meta = {
    name: 'list-users',
    description: 'commands.list-users.description',
    usage: 'list-users [page] [limit] [search]',
    isActive: true,
    roleLevels : ["admin"],
  };

  constructor(private readonly usersService: UsersService) {}

  async execute(
    dto: ExecuteCommandDto,
    t: (key: string, vars?: Record<string, any>) => string
  ): Promise<ExecuteCommandPaginatedResponseDto<PrismaUser>> {
    let page: number = 1;
    let limit: number = 10;
    let search: string | undefined;

    if (dto.args.length > 0) {
      const arg1: number = Number(dto.args[0]);
      if (!isNaN(arg1) && arg1 > 0) page = arg1;
    }

    if (dto.args.length > 1) {
      const arg2: number = Number(dto.args[1]);
      if (!isNaN(arg2) && arg2 > 0) limit = arg2;
    }

    if (dto.args.length > 2) {
      search = dto.args.slice(2).join(' ');
    }

    const paginated: Paginated<PrismaUser> = await this.usersService.getUsersPaginated(
      page,
      limit,
      search
    );

    console.log("ListUsersHandler executed with:", { page, limit, search, total: paginated.meta.total });

    const message: string =
      paginated.data.length === 0
        ? t('users.not_found')
        : t('users.listed', { count: paginated.data.length });

    const type: 'info' | 'success' = paginated.data.length === 0 ? 'info' : 'success';

    return {
      message,
      type,
      paginated,
    };
  }
}