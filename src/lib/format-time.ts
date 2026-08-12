import {
  differenceInDays,
  differenceInHours,
  differenceInMinutes,
  format,
  formatDistanceToNowStrict,
} from 'date-fns';

export function formatKickoffCountdown(date: Date) {
  return `Kickoff in ${formatDistanceToNowStrict(date)}`;
}

export function formatRelativeShort(date: Date) {
  const now = new Date();
  const minutes = differenceInMinutes(date, now);
  if (minutes <= 0) return 'Now';
  if (minutes < 60) return `${minutes}m`;
  const hours = differenceInHours(date, now);
  if (hours < 24) return `${hours}h`;
  const days = differenceInDays(date, now);
  return `${days}d`;
}

export function formatMemberSince(date: Date) {
  return format(date, 'MMMM yyyy');
}

export function formatTimeAgo(date: Date) {
  const now = new Date();
  const minutes = differenceInMinutes(now, date);
  if (minutes < 1) return 'now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = differenceInHours(now, date);
  if (hours < 24) return `${hours}h ago`;
  const days = differenceInDays(now, date);
  return `${days}d ago`;
}
