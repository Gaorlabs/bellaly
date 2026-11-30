import { useEffect } from 'react';
import { STORE_CONFIG } from '../config/store';

interface SeoConfig {
  title: string;
  description: string;
  jsonLd?: Record<string, unknown> | null;
}

const JSON_LD_SCRIPT_ID = 'valera-dynamic-jsonld';

export function useSeo({ title, description, jsonLd }: SeoConfig): void {
  useEffect(() => {
    const fullTitle = title.includes(STORE_CONFIG.brandName)
      ? title
      : `${title} — ${STORE_CONFIG.brandFullName}`;
    document.title = fullTitle;

    const setMeta = (selector: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        if (selector.includes('property=')) {
          const match = selector.match(/property="([^"]+)"/);
          if (match) el.setAttribute('property', match[1]);
        } else {
          const match = selector.match(/name="([^"]+)"/);
          if (match) el.setAttribute('name', match[1]);
        }
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', fullTitle);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[name="twitter:title"]', fullTitle);
    setMeta('meta[name="twitter:description"]', description);

    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    const existingScript = document.getElementById(JSON_LD_SCRIPT_ID);
    if (jsonLd) {
      const script = existingScript ?? document.createElement('script');
      script.id = JSON_LD_SCRIPT_ID;
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(jsonLd);
      if (!existingScript) {
        document.head.appendChild(script);
      }
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [title, description, jsonLd]);
}
