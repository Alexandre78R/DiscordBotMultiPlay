import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { I18nService, Lang } from '../../../modules/core/i18n/i18n.service';
import { isMemberRole } from '../roles.util';

@Injectable()
export class MemberGuard implements CanActivate {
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
      .map(r => r.trim())
      .filter(Boolean);

    if (!isMemberRole(roles)) {
      return {
        success: false,
        message: t('commands.permission_denied'),
      };
    }

    return true;
  }
}