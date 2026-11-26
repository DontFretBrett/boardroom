import 'server-only';
import { board } from '@vercel/board';
import type { Viewer } from './auth';

export function boardConfig() {
  return {
    name: process.env.BOARDROOM_WORKSPACE_NAME || 'My workspace',
    board:
      process.env.BOARDROOM_BOARD_NAME ||
      `Boardroom-${process.env.VERCEL_PROJECT_ID?.slice(-8) || 'personal'}`,
    channel: process.env.BOARDROOM_CHANNEL || 'work',
  };
}
// This handle stays server-side. On Vercel it authenticates as the deployment.
// Do not expose team.fetch: browsers only get the authenticated application API.
export function getBoard(viewer?: Viewer) {
  const b = board({ name: boardConfig().board });
  return viewer ? b.as(viewer.profile) : b;
}
