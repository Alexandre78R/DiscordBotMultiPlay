import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { I18nService, Lang } from '../../../modules/core/i18n/i18n.service';
import { isAdminRole } from '../roles.util';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly i18n: I18nService) {}

  canActivate(context: ExecutionContext): boolean | any {
    const req: any = context.switchToHttp().getRequest();

    const body: any = req.body ?? {};
    const lang: Lang = body.lang ?? 'en';

    const t = (key: string, vars?: Record<string, string | number>) =>
      this.i18n.t(key, lang, vars);

    const rolesString: string = body.authorRole ?? '';
    const roles: string[] = rolesString
      .split(',')
      .map((r: string) => r.trim())
      .filter(Boolean);

    if (!isAdminRole(roles)) {
      return {
        success: false,
        message: t('commands.permission_denied'),
      };
    }

    return true;
  }
}