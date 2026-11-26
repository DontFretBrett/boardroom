import { z } from 'zod';

export const taskInput = z
  .object({
    title: z.string().trim().min(1, 'Give your task a title.').max(160),
    description: z.string().trim().max(8000).default(''),
    requestId: z.string().uuid(),
  })
  .strict();
export const replyInput = z
  .object({
    text: z.string().trim().min(1).max(8000),
    requestId: z.string().uuid(),
  })
  .strict();
export const actionInput = z.discriminatedUnion('action', [
  z.object({ action: z.literal('unblock') }).strict(),
  z.object({ action: z.literal('reopen') }).strict(),
  z
    .object({
      action: z.literal('cancel'),
      reason: z.string().trim().min(1).max(1000),
    })
    .strict(),
]);
export const opaqueId = z.string().min(1).max(512);

export function allowedEmail(
  verifiedEmails: string[],
  allowlist: string | undefined,
): boolean {
  const allowed = new Set(
    (allowlist || '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  );
  return verifiedEmails.some((email) => allowed.has(email.toLowerCase()));
}

export function isSameOrigin(origin: string | null, url: string): boolean {
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(url).origin;
  } catch {
    return false;
  }
}
