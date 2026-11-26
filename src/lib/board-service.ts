import type { Board, MessageView, ThreadSummaryView } from '@vercel/board';
import type { Task, Message, Workspace, Agent } from './types';
import { AppError } from './errors';

export function taskState(
  message: MessageView,
  now = Date.now(),
): Task['state'] {
  const task = message.task;
  if (!task) return 'ready';
  return task.state === 'claimed' &&
    task.claim &&
    Date.parse(task.claim.until) <= now
    ? 'ready'
    : task.state;
}

export function displayName(message: MessageView) {
  return message.author?.name?.startsWith('person-') &&
    message.labels['boardroom.author']
    ? message.labels['boardroom.author']
    : message.author?.name || message.by.actor;
}

export function mapTask(
  summary: ThreadSummaryView,
  actors: Map<string, string>,
  principal: string,
  actor: string,
  canManage: boolean,
): Task {
  const m = summary.message;
  const [first, ...rest] = m.text.split('\n');
  const state = taskState(m);
  const agentId = state === 'claimed' ? m.task?.claim?.actor || null : null;
  return {
    id: m.id,
    title: first.replace(/^#{1,6}\s+/, '').slice(0, 160) || 'Untitled task',
    description: rest.join('\n').trim(),
    state,
    channel: m.channel,
    createdAt: m.createdAt,
    updatedAt: summary.last?.createdAt || m.editedAt || m.createdAt,
    owner: m.task?.owner || m.by.actor,
    author: displayName(m),
    agent: agentId ? actors.get(agentId) || 'Agent' : null,
    agentId,
    claimUntil: m.task?.claim?.until || null,
    replies: summary.replies,
    reason: m.task?.blocked?.reason || m.task?.reason || null,
    result: m.task?.result || null,
    needs: m.task?.needs || [],
    canManage:
      canManage || (m.task?.owner === principal && m.task?.by === actor),
  };
}

export function mapMessage(m: MessageView): Message {
  return {
    id: m.id,
    text: m.deleted ? 'This message was removed.' : m.text,
    author: displayName(m),
    kind:
      m.author &&
      ['agent', 'deployment', 'workflow'].includes(m.author.kind) &&
      !m.author.name.startsWith('person-')
        ? 'agent'
        : 'person',
    createdAt: m.createdAt,
    deleted: m.deleted,
  };
}

export function canInChannel(
  can: Record<string, readonly string[]>,
  channel: string,
  permission: string,
) {
  const exact = can[channel];
  if (exact) return exact.includes(permission);
  const prefix = Object.keys(can)
    .filter(
      (p) =>
        p.endsWith('/') &&
        (channel === p.slice(0, -1) || channel.startsWith(p)),
    )
    .sort((a, b) => b.length - a.length)[0];
  return (can[prefix || '*'] || []).includes(permission);
}

export async function readWorkspace(
  b: Board,
  config: { name: string; board: string; channel: string },
  viewer: { name: string; email: string },
  after?: string,
): Promise<Workspace> {
  const [page, actors, me, discovery] = await Promise.all([
    b.tasks.list({
      channel: config.channel,
      state: 'all',
      limit: 100,
      ...(after ? { after } : {}),
    }),
    b.actors(),
    b.me(),
    b.discovery(),
  ]);
  const names = new Map(actors.map((a) => [a.id, a.name]));
  const tasks = page.tasks
    .filter((t) => !t.message.deleted)
    .map((t) =>
      mapTask(
        t,
        names,
        me.principal,
        me.actor,
        canInChannel(me.can, config.channel, 'manage'),
      ),
    );
  const agents: Agent[] = actors
    .filter(
      (a) =>
        ['agent', 'deployment', 'workflow'].includes(a.kind) &&
        !a.name.startsWith('person-'),
    )
    .map((a) => {
      const active = tasks.filter((t) => t.agentId === a.id);
      const activity = page.tasks
        .flatMap((t) => [t.message, ...(t.last ? [t.last] : [])])
        .filter((m) => m.by.actor === a.id)
        .map((m) => m.createdAt)
        .sort();
      return {
        id: a.id,
        name: a.name,
        handle: a.handle,
        via: a.via?.name || null,
        taskCount: active.length,
        lastSeen: activity.at(-1) || null,
      };
    });
  return {
    ...config,
    team: discovery.team_id || '',
    ownerActor: me.actor,
    user: viewer,
    tasks,
    agents,
    cursor: page.cursor,
    next: page.tasks.length === 100 ? page.cursor : null,
    canPost: canInChannel(me.can, config.channel, 'post'),
  };
}

export async function readThread(b: Board, channel: string, id: string) {
  const [thread, me, actors] = await Promise.all([
    b.thread(id, { limit: 100 }),
    b.me(),
    b.actors(),
  ]);
  if (thread.message.channel !== channel || !thread.message.task)
    throw new AppError(404, 'This task is not in this workspace.');
  const task = mapTask(
    {
      message: thread.message,
      replies: thread.replies.length,
      last: thread.replies.at(-1) || null,
    },
    new Map(actors.map((a) => [a.id, a.name])),
    me.principal,
    me.actor,
    canInChannel(me.can, channel, 'manage'),
  );
  return {
    task,
    messages: [thread.message, ...thread.replies].map(mapMessage),
    cursor: thread.cursor,
    hasMore: thread.replies.length === 100,
  };
}
