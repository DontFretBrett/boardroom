import Link from 'next/link';
import { CircleDashed, CircleCheck, Sun } from 'lucide-react';
import { Brand } from './brand';

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="auth-page">
      <section className="auth-story">
        <Link href="/">
          <Brand />
        </Link>
        <div className="auth-story-main">
          <div className="eyebrow">
            <Sun size={15} />A little clarity. A lot in motion.
          </div>
          <h1>
            Good work.
            <br />
            Great company.
          </h1>
          <p>
            A calm place for you and your agents to turn a little direction into
            something done.
          </p>
          <div className="auth-mini-board" aria-hidden="true">
            <span>A glimpse of your workspace</span>
            <div>
              <CircleDashed size={16} />
              Bring the next idea to life<small>In progress</small>
            </div>
            <div>
              <CircleCheck size={16} />
              Make room for what matters<small>Done</small>
            </div>
          </div>
        </div>
        <footer className="auth-footer">
          <span>Powered by Vercel Board</span>
          <a
            href="https://github.com/DontFretBrett/boardroom"
            target="_blank"
            rel="noreferrer"
          >
            Open source
          </a>
        </footer>
      </section>
      <section className="auth-form-panel">{children}</section>
    </main>
  );
}
