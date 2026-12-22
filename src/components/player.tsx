'use client';
// A lesson. Until it is pressed it is a plain link to YouTube and nothing is loaded from there;
// pressed, it becomes the player in place (youtube-nocookie, so no tracking before playing).
import { useState } from 'react';

type Props = { slug: string; id: string; title: string; label: string; color: string };

export function Player({ slug, id, title, label, color }: Props) {
  const [playing, setPlaying] = useState(false);
  if (playing)
    return (
      <div className="player">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&hl=ar`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
    );
  return (
    <a
      className="player"
      href={`https://www.youtube.com/watch?v=${id}`}
      data-cta
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        setPlaying(true);
      }}
    >
      <span className="player-face" style={{ background: color }}>
        <img src={`/sheets/${slug}.webp`} width={680} height={960} alt="" />
      </span>
      <span className="player-go">
        <span>{label}</span>
      </span>
    </a>
  );
}
