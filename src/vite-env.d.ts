/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Adresse du serveur Umami (mesure d'audience), ex. https://stats.example.com. */
  readonly UMAMI_URL?: string;
  /** Identifiant du site dans Umami. */
  readonly UMAMI_WEBSITE_ID?: string;
}
