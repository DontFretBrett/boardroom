import { api } from '@/lib/api';
import { boardConfig, getBoard } from '@/lib/board';
import { opaqueId } from '@/lib/validation';

export const maxDuration = 30;
export async function GET(request: Request) {
  return api(request, async (viewer) => {
    const after = new URL(request.url).searchParams.get('after');
    const result = await getBoard(viewer).poll(
      {
        channel: boardConfig().channel,
        ...(after ? { after: opaqueId.parse(after) } : {}),
        wait: 20,
      },
      request.signal,
    );
    return { cursor: result.cursor, changed: result.events.length > 0 };
  });
}
