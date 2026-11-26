import { UserButton } from '@clerk/nextjs';
import { LockKeyhole } from 'lucide-react';
import { AuthShell } from '@/components/auth-shell';
import { redirect } from 'next/navigation';
export default function Access() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) redirect('/setup');
  return (
    <AuthShell>
      <div className="access-panel">
        <LockKeyhole size={29} />
        <h1>This is a private workspace.</h1>
        <p>
          Sign in with an invited, verified email address. The workspace owner
          can add your email in the deployment settings.
        </p>
        <UserButton />
      </div>
    </AuthShell>
  );
}
