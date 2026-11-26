import Link from 'next/link';
import { AuthShell } from '@/components/auth-shell';
export default function NotFound() {
  return (
    <AuthShell>
      <div className="setup-card">
        <h2>A little off course.</h2>
        <p>We couldn’t find that page. Your workspace is right here.</p>
        <Link className="button primary" href="/">
          Back to your workspace
        </Link>
      </div>
    </AuthShell>
  );
}
