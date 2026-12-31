import type { BranchId } from '../types/tree';

const PALETTES: Record<BranchId, [string, string]> = {
  kobzar: ['#f59e0b', '#78350f'],
  lithuania: ['#10b981', '#064e3b'],
  malamud: ['#38bdf8', '#0c4a6e'],
  shub: ['#a78bfa', '#4c1d95'],
  levin: ['#fb7185', '#881337']
};

const cache = new Map<string, string>();

export function makeAvatar(initials: string, branch: BranchId): string {
  const key = `${initials}:${branch}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const [c1, c2] = PALETTES[branch] || ['#38bdf8', '#1e3a8a'];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 120 120">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>
    <rect width="120" height="120" rx="60" fill="url(#g)"/>
    <circle cx="60" cy="43" r="19" fill="rgba(255,255,255,0.22)"/>
    <path d="M24 108 C24 80, 96 80, 96 108" fill="rgba(255,255,255,0.22)"/>
    <text x="60" y="73" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif" font-weight="800" font-size="25">${initials}</text>
  </svg>`;
  const uri = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  cache.set(key, uri);
  return uri;
}
