/**
 * URL of a file of public/, taking into account the path the atlas is served under
 * (BASE_PATH at build time, see vite.config.ts): `publicUrl('maps/lotm-world.svg')`.
 */
export const publicUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`;
