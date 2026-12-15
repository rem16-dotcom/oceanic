import { API_URL } from '@/api/config';

// Shared oceanic look: deep-sea navy surfaces, teal primary, aqua highlights
export const colors = {
  bg: '#03141d',          // abyss
  surface: '#0a2a3b',     // deep water
  surfaceAlt: '#06202d',  // inputs / search bar
  border: '#17475d',      // reef edge
  text: '#eafaff',        // sea foam
  textSoft: '#c4e6f0',    // body copy
  textMuted: '#8bbccd',
  textDim: '#5a8aa0',
  primary: '#0b93b8',     // main buttons / logo
  primaryPressed: '#087a99',
  accent: '#5ce1e6',      // aqua highlights, active tab, focus ring
  danger: '#ff6b6b',      // coral, for delete / errors
  overlay: 'rgba(3,20,29,0.72)',
  dashed: '#2a6a85',
};

export const PLACEHOLDERS = ['#0e3a4d', '#12445c', '#0b3b46', '#164a5e', '#103548', '#0d4a52'];

export const storageUrl = (path: string) => `${API_URL}/storage/${path}`;
