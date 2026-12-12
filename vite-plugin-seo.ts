import type { HtmlTagDescriptor, Plugin } from 'vite';

/**
 * Référencement : ce qui dépend de l'adresse publique de l'atlas (SITE_URL, ex.
 * https://lotm.bounci.fr/interactive-map/). Le titre, la description et le texte lu par les
 * moteurs avant le JavaScript sont, eux, directement dans index.html.
 *
 * - avec SITE_URL : URL canonique, image d'aperçu des réseaux sociaux, données structurées
 *   (JSON-LD : nom du site pour Google, puis l'application) et sitemap.xml, déclaré dans robots.txt ;
 * - sans : seulement un robots.txt qui autorise l'exploration.
 */
export function seo(siteUrl: string | undefined): Plugin {
  const url = siteUrl ? siteUrl.replace(/\/?$/, '/') : undefined;
  return {
    name: 'lotm-seo',

    transformIndexHtml(html) {
      if (!url) return;
      const description = /<meta\s+name="description"\s+content="([^"]*)"/.exec(html)?.[1] ?? '';
      const image = `${url}og-image.jpg`;
      const meta = (attrs: Record<string, string>): HtmlTagDescriptor => ({ tag: 'meta', attrs, injectTo: 'head' });
      const name = 'LotM Interactive Map';
      // WebSite donne à Google le nom du site affiché au-dessus du résultat (sinon : le domaine,
      // « bounci.fr ») ; WebApplication décrit l'atlas lui-même. Google n'accepte ce nom que pour
      // la racine d'un domaine ou sous-domaine, pas pour un sous-dossier : le site est donc la
      // racine, même quand l'atlas est servi plus bas (/interactive-map/, où la racine redirige).
      const siteRoot = new URL('/', url).href;
      const webSite = {
        '@type': 'WebSite',
        '@id': `${siteRoot}#website`,
        name,
        alternateName: ['LotM Map', 'Lord of the Mysteries Interactive Map'],
        url: siteRoot,
        inLanguage: 'en',
      };
      const webApp = {
        '@type': 'WebApplication',
        name,
        alternateName: ['Lord of the Mysteries Interactive Map', 'Lord of the Mysteries World Atlas'],
        url,
        description,
        image,
        applicationCategory: 'EntertainmentApplication',
        operatingSystem: 'Any',
        inLanguage: 'en',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
        about: {
          '@type': 'Book',
          name: 'Lord of the Mysteries',
          author: { '@type': 'Person', name: 'Cuttlefish That Loves Diving' },
        },
        isPartOf: { '@id': webSite['@id'] },
      };
      const jsonLd = { '@context': 'https://schema.org', '@graph': [webSite, webApp] };
      return [
        { tag: 'link', attrs: { rel: 'canonical', href: url }, injectTo: 'head' },
        meta({ property: 'og:url', content: url }),
        meta({ property: 'og:image', content: image }),
        meta({ property: 'og:image:width', content: '1200' }),
        meta({ property: 'og:image:height', content: '630' }),
        meta({ name: 'twitter:image', content: image }),
        { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(jsonLd), injectTo: 'head' },
      ];
    },

    generateBundle() {
      const robots = ['User-agent: *', 'Allow: /', ...(url ? ['', `Sitemap: ${url}sitemap.xml`] : []), ''];
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots.join('\n') });
      if (!url) return;
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${url}</loc>
    <lastmod>${today}</lastmod>
  </url>
</urlset>
`,
      });
    },
  };
}
