export type BotLang = 'en' | 'fr';

export const botLocales: Record<BotLang, Record<string, string>> = {
  en: {
    PERMISSION_DENIED: "❌ You don't have permission",
    COOLDOWN: "Please wait {remaining}s before reusing the **{name}** command!",
    BACKEND_DOWN: "⚠️ Backend unreachable, try later",
    UNKNOWN_ERROR: "⚠️ Unexpected error",
  },
  fr: {
    PERMISSION_DENIED: "❌ Tu n'as pas la permission",
    COOLDOWN: "⏱️ Veuillez patienter {remaining}s avant de réutiliser la commande **{name}** ! ",
    BACKEND_DOWN: "⚠️ Backend indisponible, réessaie plus tard",
    UNKNOWN_ERROR: "⚠️ Erreur inattendue",
  },
} as const;