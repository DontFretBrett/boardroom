import { api, body } from '@/lib/api';
import { boardConfig, getBoard } from '@/lib/board';
import { readThread } from '@/lib/board-service';
import { actionInput, opaqueId } from '@/lib/validation';
import { AppError } from '@/lib/errors';

type Context = { params: Promise<{ id: string }> };
export async function GET(request: Request, context: Context) {
  return api(request, async (viewer) =>
    readThread(
      getBoard(viewer),
      boardConfig().channel,
      opaqueId.parse((await context.params).id),
    ),
  );
}
export async function PATCH(request: Request, context: Context) {
  return api(request, async (viewer) => {
    const id = opaqueId.parse((await context.params).id),
      input = await body(request, actionInput),
      b = getBoard(viewer);
    const thread = await readThread(b, boardConfig().channel, id);
    if (!thread.task.canManage)
      throw new AppError(403, 'Only the task owner can change this task.');
    if (input.action === 'unblock') await b.tasks.unblock(id);
    if (input.action === 'reopen') await b.tasks.reopen(id);
    if (input.action === 'cancel') await b.tasks.cancel(id, input.reason);
    return { ok: true };
  });
}
