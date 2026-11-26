import { api, body } from '@/lib/api';
import { boardConfig, getBoard } from '@/lib/board';
import { taskInput } from '@/lib/validation';

export async function POST(request: Request) {
  return api(request, async (viewer) => {
    const input = await body(request, taskInput);
    const { task } = await getBoard(viewer).tasks.create(
      boardConfig().channel,
      {
        text:
          input.title + (input.description ? '\n\n' + input.description : ''),
        id: `${viewer.profile}:${input.requestId}`,
        labels: { 'boardroom.author': viewer.name, 'boardroom.source': 'web' },
        noSync: true,
      },
    );
    return { id: task.id };
  });
}
