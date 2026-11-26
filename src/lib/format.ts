import type { TaskState } from './types';

export const stateLabel: Record<TaskState, string> = {
  ready: 'Up next',
  waiting: 'Waiting',
  claimed: 'In progress',
  blocked: 'Needs you',
  completed: 'Completed',
  failed: 'Needs a retry',
  canceled: 'Canceled',
};
export function relativeTime(date: string, now = Date.now()) {
  const minutes = Math.max(0, Math.floor((now - Date.parse(date)) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}
export function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((n) => n[0])
      .join('')
      .toUpperCase() || 'B'
  );
}
export function shellQuote(value: string) {
  return "'" + value.replace(/'/g, "'\\''") + "'";
}
