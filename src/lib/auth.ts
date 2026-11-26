import 'server-only';
import { auth, currentUser } from '@clerk/nextjs/server';
import { createHash } from 'node:crypto';
import { allowedEmail } from './validation';
import { AppError } from './errors';

export type Viewer = {
  id: string;
  name: string;
  email: string;
  profile: string;
};
export function configured() {
  return Boolean(
    process.env.CLERK_SECRET_KEY &&
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
    process.env.BOARDROOM_ALLOWED_EMAILS?.trim(),
  );
}
export async function requireViewer(): Promise<Viewer> {
  if (!configured())
    throw new AppError(503, 'Your workspace needs a little setup.');
  const { userId } = await auth();
  if (!userId) throw new AppError(401, 'Sign in to open your workspace.');
  const user = await currentUser();
  const verified =
    user?.emailAddresses
      .filter((e) => e.verification?.status === 'verified')
      .map((e) => e.emailAddress) || [];
  if (!user || !allowedEmail(verified, process.env.BOARDROOM_ALLOWED_EMAILS)) {
    throw new AppError(
      403,
      'This account has not been invited to this workspace.',
    );
  }
  return {
    id: userId,
    name: user.firstName || user.fullName || 'You',
    email: verified[0],
    profile:
      'person-' +
      createHash('sha256').update(userId).digest('hex').slice(0, 20),
  };
}
