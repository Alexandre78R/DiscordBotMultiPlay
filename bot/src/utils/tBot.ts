import { botLocales, BotLang } from '../config/bot-locales';

export function tBot(lang: BotLang, key: keyof typeof botLocales['en'], vars?: Record<string, string | number>) {
  let text: string = botLocales[lang]?.[key] ?? key;

  if (vars) {
    for (const k in vars) {
      text = text.replace(`{${k}}`, String(vars[k]));
    }
  }

  return text;
}