// Funny avatar options
export const AVATARS = [
  '🤡', '👽', '🤖', '👻', '🦄', '🐸', '🦊', '🐧',
  '🎃', '💀', '🐔', '🦑', '🧙', '🥸', '🤠', '🧛',
];

export const AVATAR_COLORS = [
  '#7c3aed', '#06b6d4', '#f43f5e', '#10b981',
  '#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6',
];

export function getAvatarColor(index) {
  return AVATAR_COLORS[index % AVATAR_COLORS.length];
}
