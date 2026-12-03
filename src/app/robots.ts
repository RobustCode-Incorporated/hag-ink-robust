import type { MetadataRoute } from 'next';
import { SALON, SITE_URL } from '@/config/salon';
import { robotsRules } from '@/domain/seo';

export default function robots(): MetadataRoute.Robots {
  const rules = robotsRules(SALON.noIndex);
  return SALON.noIndex ? { rules } : { rules, sitemap: `${SITE_URL}/sitemap.xml`, host: SITE_URL };
}
