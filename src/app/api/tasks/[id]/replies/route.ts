import { api, body } from '@/lib/api';
import { boardConfig, getBoard } from '@/lib/board';
import { readThread } from '@/lib/board-service';
import { replyInput, opaqueId } from '@/lib/validation';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return api(request, async (viewer) => {
    const id = opaqueId.parse((await context.params).id),
      input = await body(request, replyInput),
      b = getBoard(viewer);
    await readThread(b, boardConfig().channel, id);
    const message = await b.reply(id, {
      text: input.text,
      id: `${viewer.profile}:${input.requestId}`,
      labels: { 'boardroom.author': viewer.name },
      noSync: true,
    });
    return { id: message.id };
  });
}
