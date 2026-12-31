import React from 'react';

interface LightboxProps {
  src: string;
  caption: string;
  onClose: () => void;
}

export const Lightbox: React.FC<LightboxProps> = ({ src, caption, onClose }) => {
  if (!src) return null;
  return (
    <div className="lightbox" onClick={onClose}>
      <img src={src} alt={caption} onClick={e => e.stopPropagation()} />
      {caption && <div className="lightbox-cap">{caption}</div>}
      <button type="button" className="btn" style={{ marginTop: 12 }} onClick={onClose}>
        ✕
      </button>
    </div>
  );
};
