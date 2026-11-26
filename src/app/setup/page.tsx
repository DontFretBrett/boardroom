import Link from 'next/link';
import { AuthShell } from '@/components/auth-shell';
export default function Setup() {
  return (
    <AuthShell>
      <div className="setup-card">
        <h2>
          A little setup.
          <br />
          Then you’re home.
        </h2>
        <p>Connect the essentials to open your private workspace.</p>
        <ol>
          <li>Add the Clerk integration to your Vercel project.</li>
          <li>
            Set <code>BOARDROOM_ALLOWED_EMAILS</code> to the email addresses you
            want to invite.
          </li>
          <li>Redeploy, then sign in with an invited account.</li>
        </ol>
        <p>
          The{' '}
          <a
            href="https://github.com/DontFretBrett/boardroom#deploy-your-own"
            target="_blank"
            rel="noreferrer"
          >
            deployment guide
          </a>{' '}
          walks you through each step.
        </p>
        <Link href="/demo" className="button primary">
          Explore the demo
        </Link>
      </div>
    </AuthShell>
  );
}
