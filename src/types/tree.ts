export type Lang = 'he' | 'ru' | 'en';
export type BranchId = 'kobzar' | 'lithuania' | 'malamud' | 'shub' | 'levin';
export type ViewId = 'visual' | 'list' | 'gallery' | 'doc1942' | 'history';

export interface LocalizedPersonText {
  name: string;
  years: string;
  flag: string;
  role: string;
  bio: string;
  src: string;
}

export interface SourceLink {
  url: string;
  he?: string;
  ru?: string;
  en?: string;
}

export interface PersonNode {
  id: string;
  gen: number;
  col: number;
  branch: BranchId;
  isNew?: boolean;
  mediaKey?: string;
  photo?: string;
  initials?: string;
  orig: string;
  link?: string;
  links?: SourceLink[];
  t: Record<Lang, LocalizedPersonText>;
}

export interface PositionedNode extends PersonNode {
  x: number;
  y: number;
  resolvedPhoto: string;
  fallbackAvatar: string;
  hasWebPhoto: boolean;
}

export interface UnionLink {
  id: string;
  p1: string;
  p2: string;
  divorced?: boolean;
  children: string[];
}

export interface SingleLink {
  parent: string;
  children: string[];
}

export interface GalleryItem {
  mediaKey?: string;
  img?: string;
  he: [string, string];
  ru: [string, string];
  en: [string, string];
}
