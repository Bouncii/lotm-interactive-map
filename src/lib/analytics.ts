/**
 * Mesure d'audience avec Umami (https://umami.is) : sans cookie ni donnée personnelle, et
 * seulement si le build l'a configurée (UMAMI_URL et UMAMI_WEBSITE_ID, voir .env.example).
 * Sans configuration, comme en développement, rien n'est chargé ni envoyé.
 */

type EventData = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: { track: (event: string, data?: EventData) => void };
  }
}

const { UMAMI_URL, UMAMI_WEBSITE_ID } = import.meta.env;

/** Charge le script d'Umami, qui compte aussi la visite. À appeler une fois, au démarrage. */
export function initAnalytics() {
  if (!UMAMI_URL || !UMAMI_WEBSITE_ID) return;
  const script = document.createElement('script');
  script.defer = true;
  script.src = `${UMAMI_URL.replace(/\/$/, '')}/script.js`;
  script.dataset.websiteId = UMAMI_WEBSITE_ID;
  // Les visiteurs qui ont activé « Do Not Track » dans leur navigateur ne sont pas comptés.
  script.dataset.doNotTrack = 'true';
  document.head.appendChild(script);
}

/** Enregistre une interaction (ex. `track('Open city map', { city: 'Tingen' })`). */
export function track(event: string, data?: EventData) {
  window.umami?.track(event, data);
}
