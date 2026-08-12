import { colors } from '@/constants/theme';

const TEAM_COLOR_PALETTE = [colors.blue, colors.ember, '#3EAA8C', '#8C6FE0', '#E0B23E', '#E0567D'];

function hashString(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getTeamColor(team: string) {
  return TEAM_COLOR_PALETTE[hashString(team) % TEAM_COLOR_PALETTE.length];
}
