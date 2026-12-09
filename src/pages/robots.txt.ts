import type { APIRoute } from 'astro';
import { absolute } from '../data/seo';

export const GET: APIRoute = () => new Response(`User-agent: *\nDisallow: /api/\n\nSitemap: ${absolute('/sitemap.xml')}\n`);
