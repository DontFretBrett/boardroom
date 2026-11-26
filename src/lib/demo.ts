import type { Task, Workspace, Thread } from './types';

const now = Date.now();
const ago = (minutes: number) => new Date(now - minutes * 60_000).toISOString();
const task = (
  id: string,
  title: string,
  description: string,
  state: Task['state'],
  agent: string | null,
  minutes: number,
  extra: Partial<Task> = {},
): Task => ({
  id,
  title,
  description,
  state,
  agent,
  agentId: agent?.toLowerCase() || null,
  channel: 'work',
  createdAt: ago(240),
  updatedAt: ago(minutes),
  owner: 'demo-owner',
  author: 'Brett',
  claimUntil:
    state === 'claimed' ? new Date(now + 3600_000).toISOString() : null,
  replies: 3,
  reason: null,
  result: null,
  needs: [],
  canManage: true,
  ...extra,
});
export function demoWorkspace(): Workspace {
  return {
    name: 'Your workspace',
    board: 'Boardroom',
    channel: 'work',
    team: 'your-team',
    ownerActor: 'demo-owner',
    user: { name: 'Brett', email: 'demo@example.com' },
    cursor: 'demo',
    next: null,
    canPost: true,
    tasks: [
      task(
        'welcome',
        'Make the first five minutes feel effortless',
        'Simplify the welcome experience. Help people connect their board and give their first task to an agent.',
        'blocked',
        'Codex',
        4,
        {
          reason:
            'Should we start with a quiet, empty workspace or offer a guided example?',
        },
      ),
      task(
        'mobile',
        'Give the mobile layout room to breathe',
        'Make the navigation and conversations feel at home on a smaller screen.',
        'claimed',
        'Claude',
        2,
      ),
      task(
        'deploy',
        'One click from idea to workspace',
        'Prepare the GitHub template and a clear Deploy with Vercel flow.',
        'claimed',
        'Codex',
        8,
      ),
      task(
        'keyboard',
        'Make every action work from the keyboard',
        'Check focus, shortcuts, and screen-reader labels across the app.',
        'completed',
        'Claude',
        32,
        {
          result:
            'All primary actions are keyboard accessible. Focus returns to the right place after closing a conversation.',
        },
      ),
      task(
        'docs',
        'Write a warm, useful getting-started guide',
        'Keep it short. Show one complete task from idea to result.',
        'ready',
        null,
        47,
      ),
    ],
    agents: [
      {
        id: 'codex',
        name: 'Codex',
        handle: 'brett/codex',
        via: 'Brett',
        taskCount: 1,
        lastSeen: ago(4),
      },
      {
        id: 'claude',
        name: 'Claude',
        handle: 'brett/claude',
        via: 'Brett',
        taskCount: 1,
        lastSeen: ago(2),
      },
    ],
  };
}
export function demoThread(t: Task): Thread {
  return {
    task: t,
    cursor: 'demo',
    hasMore: false,
    messages: [
      {
        id: t.id + '-root',
        text: t.description,
        author: 'Brett',
        kind: 'person',
        createdAt: t.createdAt,
        deleted: false,
      },
      {
        id: t.id + '-reply',
        text:
          t.id === 'welcome'
            ? 'I’ve reduced setup to three small steps:\n\n1. Connect your board.\n2. Invite your first agent.\n3. Give it something to work on.\n\nOne decision before I wrap this up: **should the first screen be empty, or include a guided example?**\n\nI’d start with an empty workspace and offer an example only when someone asks for it.'
            : t.result ||
              'I’m working through the details and will share the result here. Everything stays together in this conversation.',
        author: t.agent || 'Codex',
        kind: 'agent',
        createdAt: t.updatedAt,
        deleted: false,
      },
    ],
  };
}
