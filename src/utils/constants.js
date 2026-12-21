export const STORAGE_KEYS = {
  readIds: 'chaos.readIds.v1',
  savedItems: 'chaos.savedItems.v1',
  activity: 'chaos.activity.v1',
};

export const TABS = [
  { id: 'digest', label: 'The Chaos', mobileLabel: 'Digest', icon: 'zap' },
  { id: 'podcasts', label: 'Podcasts & Launches', mobileLabel: 'Watch', icon: 'play-circle' },
  { id: 'life', label: 'Life & Case Studies', mobileLabel: 'Life', icon: 'heart-handshake' },
  { id: 'vault', label: 'Knowledge Vault', mobileLabel: 'Vault', icon: 'bookmark' },
];

export const DIGEST_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI News' },
  { id: 'dev', label: 'Software & Dev' },
];

export const PODCAST_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'ai-launch', label: 'AI Launches' },
  { id: 'tech-talk', label: 'Tech Talks' },
  { id: 'podcast', label: 'Podcasts' },
  { id: 'short', label: 'Short (<20 min)' },
];

export const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'saved', label: 'Saved' },
];

export const LIFE_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'relationships', label: 'Relationships' },
  { id: 'communication', label: 'Communication' },
  { id: 'boundaries', label: 'Boundaries' },
  { id: 'decisions', label: 'Life Decisions' },
  { id: 'growth', label: 'Personal Growth' },
];
