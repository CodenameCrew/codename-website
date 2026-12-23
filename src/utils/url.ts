export const siteBase = import.meta.env.BASE_URL.replace(/\/$/, '');
export const botUrl = (import.meta.env.PUBLIC_BOT_URL || 'https://bot.codename-engine.com').replace(/\/$/, '');

export function siteUrl(path: string): string {
    return `${siteBase}/${path}`;
}
