import { Injectable } from '@nestjs/common';
import fr from './locales/fr.json';
import en from './locales/en.json';

export type Lang = 'fr' | 'en';

@Injectable()
export class I18nService {
  private readonly dict = { fr, en };

  t(key: string, lang: Lang = 'fr', vars?: Record<string, string | number>): string {
    let text =
      key.split('.').reduce((o: any, k) => o?.[k], this.dict[lang] ?? this.dict.fr) ??
      key;

    if (vars) {
      for (const k in vars) {
        text = text.replace(`{${k}}`, String(vars[k]));
      }
    }

    return text;
  }
}