import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { OG_IMAGE_HEIGHT, OG_IMAGE_URL, OG_IMAGE_WIDTH } from '../../config/platform';
import { SITE_URL, metaForPath } from './site';

function upsertMeta(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

export function RouteMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = metaForPath(pathname);
    const url = `${SITE_URL}${pathname === '/' ? '/' : pathname}`;
    document.title = meta.title;
    upsertMeta('name', 'description', meta.description);
    upsertMeta('name', 'robots', meta.robots ?? 'index, follow');
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', url);
    const image = meta.image ?? OG_IMAGE_URL;
    upsertMeta('property', 'og:image', image);
    upsertMeta('property', 'og:image:width', meta.imageWidth ?? OG_IMAGE_WIDTH);
    upsertMeta('property', 'og:image:height', meta.imageHeight ?? OG_IMAGE_HEIGHT);
    upsertMeta('name', 'twitter:card', meta.image ? 'summary' : 'summary_large_image');
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
    upsertMeta('name', 'twitter:image', image);

    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = url;
  }, [pathname]);

  return null;
}
