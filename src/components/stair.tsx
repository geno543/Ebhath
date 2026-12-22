'use client';
// Drives the paper stair with the page's scroll and keeps the words beside it in step. The words are
// all in the HTML; this only marks which are current. Without WebGL, or with reduced motion, the
// section stays an ordinary picture with the words under it (`data-still`).
import { useEffect, useRef, type ReactNode } from 'react';
import type { Pose, StairScene } from '@/components/stair-scene';

// How far the reader scrolls for each part, in screens.
const APPROACH = 0.7;
const PER_SHEET = 0.12;
const GATHER = 1.05;
const REST = 0.3;
const LAST = 28;
export const STAIR_SCREENS = 1 + APPROACH + PER_SHEET * LAST + GATHER + REST;

const clamp = (x: number) => Math.max(0, Math.min(1, x));
/** Each sheet rests in front for a third of its scroll, then the next one comes round. */
const settle = (x: number) => {
  const k = Math.floor(x);
  const r = clamp((x - k - 0.17) / 0.66);
  return k + r * r * (3 - 2 * r);
};
const poseAt = (screens: number): Pose => ({
  near: clamp(screens / APPROACH),
  at: settle(Math.max(0, Math.min(LAST, (screens - APPROACH) / PER_SHEET))),
  shut: clamp((screens - APPROACH - PER_SHEET * LAST - 0.1) / GATHER),
});

export function Stair({ stages, className, children }: { stages: number[]; className: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current!;
    const cv = canvas.current!;
    const pin = cv.parentElement!;
    if (!document.documentElement.classList.contains('motion')) {
      el.dataset.still = '';
      return;
    }
    let scene: StairScene | undefined;
    let dead = false;
    let raf = 0;
    let last = 0;
    let opening = 1; // 1 → 0 once, when the stack opens into the stair
    let ratio = 1;
    let slow = 0;
    const now: Pose = { near: 0, at: 0, shut: 0 };
    const lean = { x: 0, y: 0, tx: 0, ty: 0 };
    let hover = -1;
    let pointer: { x: number; y: number } | undefined;
    const rows = [...el.querySelectorAll<HTMLElement>('[data-row]')];
    let shown = '';

    /** How far down the section the reader is, in screens; the pin rests under the site's bar. */
    const rest = parseFloat(getComputedStyle(pin).top) || 0;
    const screens = () => (rest - el.getBoundingClientRect().top) / pin.clientHeight;
    const words = (goal: Pose) => {
      const part = goal.near < 0.45 ? 'intro' : goal.shut > 0.3 ? 'end' : 'list';
      const n = Math.round(goal.at);
      const id = `${part}${stages[n]}`;
      if (id === shown) return;
      shown = id;
      el.dataset.part = part;
      rows.forEach((r) => r.toggleAttribute('data-now', Number(r.dataset.row) === stages[n]));
    };

    const tick = (time: number) => {
      raf = 0;
      if (!scene) return;
      const gap = time - last;
      const dt = Math.min(0.05, gap / 1000);
      last = time;
      const goal = poseAt(screens());
      words(goal);
      const k = 1 - Math.exp(-dt * 10);
      now.near += (goal.near - now.near) * k;
      now.at += (goal.at - now.at) * k;
      now.shut += (goal.shut - now.shut) * k;
      lean.x += (lean.tx - lean.x) * (1 - Math.exp(-dt * 5));
      lean.y += (lean.ty - lean.y) * (1 - Math.exp(-dt * 5));
      if (opening > 0) opening = Math.max(0, opening - dt / 1.7);
      if (pointer) {
        hover = now.shut < 0.05 && opening === 0 ? scene.pick(pointer.x, pointer.y) : -1;
        pointer = undefined;
      }
      const moving = scene.draw({ ...now, shut: Math.max(now.shut, opening) }, lean, hover, dt);
      // A laptop that cannot keep up gets fewer pixels, not fewer frames.
      if (gap > 26 && gap < 200) slow++;
      else if (slow > 0) slow -= 0.5;
      if (slow > 12 && ratio > 1) {
        slow = 0;
        ratio = Math.max(1, ratio - 0.35);
        fit();
      }
      const left =
        Math.abs(goal.near - now.near) + Math.abs(goal.at - now.at) + Math.abs(goal.shut - now.shut) + Math.abs(lean.tx - lean.x) + Math.abs(lean.ty - lean.y);
      if (moving || opening > 0 || left > 0.0015) wake();
    };
    const wake = () => {
      if (raf || !scene) return;
      const box = el.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      if (performance.now() - last > 200) last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const fit = () => {
      if (!scene) return;
      const w = pin.clientWidth;
      const h = pin.clientHeight;
      const rtl = getComputedStyle(el).direction === 'rtl';
      if (matchMedia('(min-width: 900px), (orientation: landscape)').matches) {
        const size = Math.min(h * 1.02, w * 0.62);
        const cx = w * 0.3;
        scene.size(w, h, { cx: rtl ? cx : w - cx, cy: h * 0.52, size }, ratio);
      } else {
        const top = h * Number(getComputedStyle(el).getPropertyValue('--cut'));
        scene.size(w, h, { cx: w / 2, cy: top * 0.52, size: Math.min(top * 1.1, w * 1.25) }, ratio);
      }
      wake();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const b = pin.getBoundingClientRect();
      lean.tx = ((e.clientX - b.left) / b.width) * 2 - 1;
      lean.ty = ((e.clientY - b.top) / b.height) * 2 - 1;
      pointer = e.target === cv ? { x: e.clientX - b.left, y: e.clientY - b.top } : { x: -9, y: -9 };
      wake();
    };

    words(poseAt(screens()));
    const css = getComputedStyle(document.documentElement);
    const colors = ['--cyan', '--blue', '--indigo'].map((c) => css.getPropertyValue(c).trim()) as [string, string, string];
    const image = new Image();
    image.src = '/stair/print.webp';
    Promise.all([import('@/components/stair-scene'), image.decode()])
      .then(([{ StairScene: Live }]) => {
        if (dead) return;
        scene = new Live(cv, image, colors);
        const area = pin.clientWidth * pin.clientHeight;
        ratio = Math.min(devicePixelRatio, 2, Math.max(1, Math.sqrt(3_400_000 / area)));
        const start = poseAt(screens());
        Object.assign(now, start);
        if (start.near > 0.05) opening = 0; // came back to the middle of the page
        fit();
        el.dataset.live = '';
      })
      .catch(() => {
        el.dataset.still = '';
      });

    const ro = new ResizeObserver(fit);
    ro.observe(pin);
    addEventListener('scroll', wake, { passive: true });
    pin.addEventListener('pointermove', move);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener('scroll', wake);
      pin.removeEventListener('pointermove', move);
      scene?.dispose();
    };
  }, [stages]);

  return (
    <section ref={root} className={className} style={{ '--screens': STAIR_SCREENS } as React.CSSProperties}>
      <div className="stair-pin">
        <canvas ref={canvas} className="stair-canvas" aria-hidden="true" />
        {children}
      </div>
    </section>
  );
}
