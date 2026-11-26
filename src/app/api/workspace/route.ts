import { api } from '@/lib/api';
import { boardConfig, getBoard } from '@/lib/board';
import { readWorkspace } from '@/lib/board-service';
import { opaqueId } from '@/lib/validation';

export async function GET(request: Request) {
  return api(request, async (viewer) => {
    const after = new URL(request.url).searchParams.get('after');
    return readWorkspace(
      getBoard(viewer),
      boardConfig(),
      viewer,
      after ? opaqueId.parse(after) : undefined,
    );
  });
}
