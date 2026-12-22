'use client';
// The phone menu: a <details>, so it opens without script; script adds Escape, focus and scroll lock.
import { useEffect, useRef, type ReactNode } from 'react';

export function MenuButton({ open, close, children }: { open: string; close: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const d = ref.current!;
    const onToggle = () => {
      document.documentElement.style.overflow = d.open ? 'hidden' : '';
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !d.open) return;
      d.open = false;
      d.querySelector('summary')?.focus();
    };
    const wide = matchMedia('(min-width: 960px)');
    const onWide = () => wide.matches && (d.open = false);
    d.addEventListener('toggle', onToggle);
    addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      d.removeEventListener('toggle', onToggle);
      removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
      document.documentElement.style.overflow = '';
    };
  }, []);
  return (
    <details ref={ref} className="menu site-menu">
      <summary>
        <span className="menu-open">{open}</span>
        <span className="menu-close">{close}</span>
      </summary>
      <div className="menu-panel">{children}</div>
    </details>
  );
}
