export type BotLang = 'en' | 'fr';

export const botLocales: Record<BotLang, Record<string, string>> = {
  en: {
    SUCCESS: '✅ Success',
    ERROR: '❌ Error',
    WARNING: '⚠️ Warning',
    INFO: 'ℹ️ Info',
    PERMISSION_DENIED: "❌ You don't have permission",
    COOLDOWN: "Please wait {remaining}s before reusing the **{name}** command!",
    BACKEND_DOWN: "⚠️ Backend unreachable, try later",
    UNKNOWN_ERROR: "⚠️ Unexpected error",
    NOT_YOUR_BUTTON: "⚠️ This button is not for you!",
    EMPTY_LIST: "⚠️ No items to display",
    PAGE_OUT_OF_BOUNDS: "⚠️ Page {page} does not exist",
    PAGINATION_TIMEOUT: "⌛ Pagination session ended",
    COMMAND_MAINTENANCE: "⚠️ This command is currently under maintenance."

  },
  fr: {
    SUCCESS: '✅ Succès',
    ERROR: '❌ Erreur',
    WARNING: '⚠️ Attention',
    INFO: 'ℹ️ Info',
    PERMISSION_DENIED: "❌ Tu n'as pas la permission",
    COOLDOWN: "⏱️ Veuillez patienter {remaining}s avant de réutiliser la commande **{name}** ! ",
    BACKEND_DOWN: "⚠️ Backend indisponible, réessaie plus tard",
    UNKNOWN_ERROR: "⚠️ Erreur inattendue",
    NOT_YOUR_BUTTON: "⚠️ Ce bouton n'est pas pour vous !",
    EMPTY_LIST: "⚠️ Aucun élément à afficher",
    PAGE_OUT_OF_BOUNDS: "⚠️ La page {page} n'existe pas",
    PAGINATION_TIMEOUT: "⌛ La session de pagination est terminée",
    COMMAND_MAINTENANCE: "⚠️ Cette commande est actuellement en maintenance."
  },
} as const;