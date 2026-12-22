// The home page's opening: the title beside the paper stair, then what a student does on the way down
// it, one word at a time, then the way in. The words are all in the HTML; <Stair> marks the current one.
import { Stair } from '@/components/stair';
import { copy as m } from '@/copy';
import { lessons, stages } from '@/site/lessons';

export function StairHero() {
  return (
    <Stair className="stair" stages={lessons.map((l) => stages.indexOf(l.stage))}>
      <img src="/stair/still.webp" width={1200} height={1200} alt="" className="stair-still" loading="lazy" />
      <div className="wrap stair-words">
        <div className="stair-intro">
          <h1>{m.hero.title}</h1>
          <a href="/programs" className="button" data-cta>
            {m.hero.cta}
          </a>
          <p>{m.hero.what}</p>
        </div>
        <ol className="stair-list" aria-label={m.hero.path}>
          {stages.map((s, i) => (
            <li key={s} data-row={i}>
              {m.path[s]}
            </li>
          ))}
        </ol>
        <div className="stair-end">
          <h2>{m.hero.endTitle}</h2>
          <a href="/apply" className="button" data-cta>
            {m.cta.join}
          </a>
        </div>
      </div>
    </Stair>
  );
}
