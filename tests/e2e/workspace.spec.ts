import { test, expect } from '@playwright/test';

test('task, conversation, reply, and keyboard flows work', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/demo');
  await expect(page.getByRole('heading', { name: /Your work/ })).toBeVisible();
  await page.getByRole('button', { name: /A decision for you/ }).click();
  const conversation = page
    .getByRole('dialog')
    .filter({
      has: page.getByRole('heading', {
        name: 'Make the first five minutes feel effortless',
      }),
    });
  await expect(conversation).toBeVisible();
  await conversation
    .getByLabel('Your reply')
    .fill('Start with a quiet, empty workspace.');
  await conversation.getByRole('button', { name: 'Send reply' }).click();
  await expect(
    conversation.getByText('Start with a quiet, empty workspace.', {
      exact: true,
    }),
  ).toBeVisible();
  await conversation.getByRole('button', { name: 'Return to queue' }).click();
  await expect(
    conversation.getByText('Up next', { exact: true }),
  ).toBeVisible();
  await conversation
    .getByRole('button', { name: 'Close conversation' })
    .click();
  await page.getByRole('button', { name: 'New task', exact: true }).click();
  const form = page
    .getByRole('dialog')
    .filter({ has: page.getByRole('heading', { name: 'What’s next?' }) });
  await form
    .getByLabel('Task', { exact: true })
    .fill('A thoughtful little improvement');
  await form.getByLabel('A little context').fill('Keep the details clear.');
  await form.getByRole('button', { name: 'Create task' }).click();
  await expect(
    page
      .getByRole('dialog')
      .getByRole('heading', { name: 'A thoughtful little improvement' }),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Tasks', exact: true }).click();
  await page.getByRole('textbox', { name: 'Find a task' }).fill('thoughtful');
  await expect(
    page.getByRole('button', { name: /A thoughtful little improvement/ }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test('navigation, dark mode, connect, and narrow layouts', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name: 'Agents', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Your agents.' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Codex', exact: true }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Connect agent', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Bring your agent.' }),
  ).toBeVisible();
  await page.getByText('Prefer the terminal?').click();
  await expect(page.locator('pre')).toContainText('--from');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test('unauthenticated API access and cross-origin writes are refused', async ({
  request,
}) => {
  const read = await request.get('/api/workspace');
  expect(read.status()).toBe(401);
  const write = await request.post('/api/tasks', {
    headers: { origin: 'https://untrusted.example' },
    data: { title: 'No', requestId: crypto.randomUUID() },
  });
  expect(write.status()).toBe(403);
  expect(await write.json()).toHaveProperty('error');
});
