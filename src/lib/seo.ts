import { site } from '../data/site.ts';

export interface Crumb { name: string; href: string }

const abs = (p: string) => new URL(p, site.url).href;

export function breadcrumbLd(crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.href) })),
  };
}

export function websiteLd(description: string) {
  return { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, alternateName: site.nameEn, url: `${site.url}/`, inLanguage: site.lang, description };
}

export function articleLd(a: { headline: string; description: string; path: string; published: string; modified: string }) {
  const org = { '@type': 'Organization', name: site.name, url: `${site.url}/` };
  return {
    '@context': 'https://schema.org', '@type': 'Article', headline: a.headline, description: a.description,
    mainEntityOfPage: abs(a.path), inLanguage: site.lang, datePublished: a.published, dateModified: a.modified,
    author: org, publisher: org, image: `${site.url}/og-default.png`,
  };
}

/** 仅用于页面上实际展示全部问答的 FAQ 页。 */
export function faqLd(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}
