import { test } from 'node:test';
import assert from 'node:assert/strict';
import { board } from '@vercel/board';
import { local } from '@vercel/board/backend-local';
import {
  readWorkspace,
  readThread,
  taskState,
  canInChannel,
} from '../src/lib/board-service';
import {
  allowedEmail,
  isSameOrigin,
  taskInput,
  replyInput,
} from '../src/lib/validation';

test('verified allowlist fails closed and matches whole email addresses', () => {
  assert.equal(allowedEmail(['owner@example.com'], undefined), false);
  assert.equal(allowedEmail([], 'owner@example.com'), false);
  assert.equal(
    allowedEmail(
      ['OWNER@example.com'],
      ' owner@example.com, second@example.com ',
    ),
    true,
  );
  assert.equal(
    allowedEmail(['attacker+owner@example.com'], 'owner@example.com'),
    false,
  );
});
test('writes require an exact same-origin request', () => {
  assert.equal(
    isSameOrigin(null, 'https://board.example.com/api/tasks'),
    false,
  );
  assert.equal(
    isSameOrigin(
      'https://board.example.com.attacker.com',
      'https://board.example.com/api/tasks',
    ),
    false,
  );
  assert.equal(
    isSameOrigin(
      'https://board.example.com',
      'https://board.example.com/api/tasks',
    ),
    true,
  );
});
test('input limits and idempotency keys are enforced', () => {
  assert.equal(
    taskInput.safeParse({
      title: ' ',
      description: '',
      requestId: crypto.randomUUID(),
    }).success,
    false,
  );
  assert.equal(
    replyInput.safeParse({
      text: 'x'.repeat(8001),
      requestId: crypto.randomUUID(),
    }).success,
    false,
  );
  assert.equal(
    taskInput.safeParse({ title: 'Task', requestId: 'not-a-uuid' }).success,
    false,
  );
});
test('channel permissions use the most specific pattern', () => {
  assert.equal(
    canInChannel(
      { '*': ['read', 'post'], 'work/': ['read'] },
      'work/design',
      'post',
    ),
    false,
  );
  assert.equal(
    canInChannel(
      { '*': ['read'], 'work/': ['read', 'post'] },
      'work/design',
      'post',
    ),
    true,
  );
});
test('a real Board task moves from creation through agent work and human input to completion', async () => {
  const backend = local({ memory: true });
  const base = board({ backend }),
    human = base.as('person-test'),
    worker = base.as('codex');
  try {
    const requestId = crypto.randomUUID();
    const first = await human.tasks.create('work', {
      text: 'A real task\n\nMake the useful thing.',
      id: requestId,
      labels: { 'boardroom.author': 'Brett' },
      noSync: true,
    });
    const duplicate = await human.tasks.create('work', {
      text: 'A real task\n\nMake the useful thing.',
      id: requestId,
    });
    assert.equal(first.task.id, duplicate.task.id);
    const config = { name: 'Test workspace', board: 'Test', channel: 'work' },
      viewer = { name: 'Brett', email: 'test@example.com' };
    let snapshot = await readWorkspace(human, config, viewer);
    assert.equal(snapshot.tasks.length, 1);
    assert.equal(snapshot.tasks[0].title, 'A real task');
    assert.equal(snapshot.tasks[0].author, 'Brett');
    assert.equal(snapshot.tasks[0].state, 'ready');
    const claim = await worker.tasks.claim({
      channel: 'work',
      from: [snapshot.ownerActor],
    });
    assert.ok(claim);
    assert.equal(claim.task.id, first.task.id);
    await worker.reply(first.task.id, 'Working on it.');
    snapshot = await readWorkspace(human, config, viewer);
    assert.equal(snapshot.tasks[0].state, 'claimed');
    assert.equal(snapshot.tasks[0].agent, 'codex');
    assert.equal(snapshot.agents.length, 1);
    assert.equal(snapshot.agents[0].name, 'codex');
    assert.equal(
      taskState({
        ...claim.task,
        task: {
          ...claim.task.task!,
          claim: { actor: 'codex', until: new Date(0).toISOString() },
        },
      }),
      'ready',
    );
    await claim.block('Which direction should I take?');
    let thread = await readThread(human, 'work', first.task.id);
    assert.equal(thread.task.state, 'blocked');
    assert.equal(thread.task.canManage, true);
    await human.reply(first.task.id, {
      text: 'Keep it simple.',
      labels: { 'boardroom.author': 'Brett' },
    });
    await human.tasks.unblock(first.task.id);
    const resumed = await worker.tasks.claim(first.task.id);
    await resumed.complete('Shipped and checked.');
    thread = await readThread(human, 'work', first.task.id);
    assert.equal(thread.task.state, 'completed');
    assert.equal(thread.task.result, 'Shipped and checked.');
    assert.ok(
      thread.messages.some(
        (m) => m.text === 'Keep it simple.' && m.author === 'Brett',
      ),
    );
    await assert.rejects(
      () => readThread(human, 'other-channel', first.task.id),
      /not in this workspace/,
    );
  } finally {
    await backend.close();
  }
});
