// The pages in navigation order. `apply` is reached from the Join button, not from the links.
export const nav = ['programs', 'courses', 'about', 'team', 'contact'] as const;
export const pages = [...nav, 'apply'] as const;
export type PageSlug = (typeof pages)[number];
