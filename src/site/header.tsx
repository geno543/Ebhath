import { MenuButton } from '@/components/menu';
import { copy as m } from '@/copy';
import { CONTACT, DONATE } from '@/site/config';
import { nav } from '@/site/pages';

export function Header({ path }: { path: string }) {
  const links = nav.map((slug) => ({
    href: `/${slug}`,
    label: m.pages[slug].nav,
    current: path === `/${slug}` || path.startsWith(`/${slug}/`),
  }));
  // These pages have their own action on the screen, so the bar stays quiet.
  const quiet = path === '/' || path.startsWith('/courses/') || path === '/apply' || path === '/team';
  return (
    <header className="bar">
      <div className="wrap bar-in">
        <a href="/" className="brand">
          <img src="/brand/mark.webp" width={44} height={41} alt="" />
          <span>{m.brand.name}</span>
        </a>
        <nav aria-label={m.nav.label} className="bar-nav">
          {links.map((l) => (
            <a key={l.href} href={l.href} aria-current={l.current ? 'page' : undefined} className="bar-link">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="bar-end">
          <a href={DONATE} className="bar-link bar-donate">
            {m.footer.donate}
          </a>
          {quiet ? null : (
            <a href="/apply" className="button button-small bar-cta" data-cta>
              {m.cta.join}
            </a>
          )}
          <MenuButton open={m.nav.menu} close={m.nav.close}>
            <nav aria-label={m.nav.label} className="menu-nav">
              <a href="/" aria-current={path === '/' ? 'page' : undefined}>
                {m.nav.home}
              </a>
              {links.map((l) => (
                <a key={l.href} href={l.href} aria-current={l.current ? 'page' : undefined}>
                  {l.label}
                </a>
              ))}
            </nav>
            <div className="menu-end">
              <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              <a href={DONATE}>{m.footer.donate}</a>
            </div>
          </MenuButton>
        </div>
      </div>
    </header>
  );
}
