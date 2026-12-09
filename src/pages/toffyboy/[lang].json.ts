import type { APIRoute } from 'astro';
import { langs, type Lang } from '../../data/i18n';
import { getRetroContent } from '../../data/retro';

export const getStaticPaths = () => langs.map((lang) => ({ params: { lang } }));
export const GET: APIRoute = ({ params }) => Response.json(getRetroContent(params.lang as Lang));
