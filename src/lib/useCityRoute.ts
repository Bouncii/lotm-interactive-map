import { useCallback, useEffect, useState } from 'react';

const PREFIX = '#/ville/';

const read = () => (location.hash.startsWith(PREFIX) ? decodeURIComponent(location.hash.slice(PREFIX.length)) : null);

/** Ville affichée, synchronisée avec l'URL (#/ville/<id>) : le bouton Retour du navigateur fonctionne. */
export function useCityRoute() {
  const [cityId, setCityId] = useState<string | null>(read);

  useEffect(() => {
    const onHash = () => setCityId(read());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = useCallback((id: string | null) => {
    const target = id ? PREFIX + encodeURIComponent(id) : '#/';
    if (location.hash !== target) location.hash = target;
    setCityId(id);
  }, []);

  return [cityId, navigate] as const;
}
