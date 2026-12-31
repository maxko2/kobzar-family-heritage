import React from 'react';
import type { GalleryItem, Lang } from '../types/tree';
import { resolveMedia } from '../data/media';

interface GalleryViewProps {
  items: GalleryItem[];
  lang: Lang;
  title: string;
  description: string;
  onOpenLightbox: (src: string, caption: string) => void;
}

export const GalleryView: React.FC<GalleryViewProps> = ({
  items,
  lang,
  title,
  description,
  onOpenLightbox
}) => {
  return (
    <div className="page-wrap">
      <div className="card-box">
        <h2 style={{ marginTop: 0 }}>{title}</h2>
        <p style={{ color: 'var(--muted)', fontSize: 13.5 }}>{description}</p>
        <div className="gallery-grid">
          {items.map((g, idx) => {
            const [itemTitle, itemDesc] = g[lang];
            const src = resolveMedia(g.mediaKey, g.img);
            return (
              <div className="gal-card" key={idx}>
                <img
                  src={src}
                  alt={itemTitle}
                  loading="lazy"
                  decoding="async"
                  onClick={() => onOpenLightbox(src, itemTitle)}
                />
                <div className="gal-body">
                  <div className="gal-title">{itemTitle}</div>
                  <div style={{ color: 'var(--muted)' }}>{itemDesc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
