import { redirect } from 'next/navigation';
import { WorkspaceApp } from '@/components/workspace';
import { requireViewer, configured } from '@/lib/auth';
import { AppError } from '@/lib/errors';
import { getBoard, boardConfig } from '@/lib/board';
import { readWorkspace } from '@/lib/board-service';

export const dynamic = 'force-dynamic';
export default async function Home() {
  if (!configured()) redirect('/setup');
  let viewer;
  try {
    viewer = await requireViewer();
  } catch (error) {
    if (error instanceof AppError && error.status === 403) redirect('/access');
    redirect('/sign-in');
  }
  try {
    const workspace = await readWorkspace(
      getBoard(viewer),
      boardConfig(),
      viewer,
    );
    return <WorkspaceApp initial={workspace} />;
  } catch {
    return (
      <WorkspaceApp
        initialError="Your account is connected, but we couldn’t reach your board. Check the deployment’s Board access, then try again."
        userName={viewer.name}
      />
    );
  }
}
