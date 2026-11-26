import 'server-only';
import { BoardError } from '@vercel/board';
import { ZodError, type ZodType } from 'zod';
import { requireViewer, type Viewer } from './auth';
import { AppError } from './errors';
import { isSameOrigin } from './validation';

export function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
export async function api(
  request: Request,
  run: (viewer: Viewer) => Promise<unknown>,
) {
  try {
    if (
      request.method !== 'GET' &&
      !isSameOrigin(request.headers.get('origin'), request.url)
    )
      throw new AppError(403, 'The request came from another site.');
    const viewer = await requireViewer();
    return json(await run(viewer));
  } catch (error) {
    if (error instanceof AppError)
      return json({ error: error.message }, error.status);
    if (error instanceof ZodError)
      return json(
        {
          error:
            error.issues[0]?.message || 'Check the information and try again.',
        },
        400,
      );
    if (error instanceof BoardError) {
      console.error('Board request failed', error.code);
      const message =
        error.status === 403
          ? 'This workspace does not have permission to do that.'
          : error.status === 409
            ? 'This task changed. Refresh it and try again.'
            : error.status === 429
              ? 'The board is busy. Please try again in a moment.'
              : error.status === 404
                ? 'That task could not be found.'
                : 'We couldn’t reach your board. Please try again.';
      return json(
        { error: message },
        [403, 404, 409, 429].includes(error.status) ? error.status : 502,
      );
    }
    console.error(
      'Workspace request failed',
      error instanceof Error ? error.name : 'Unknown',
    );
    return json(
      { error: 'Something interrupted the connection. Please try again.' },
      500,
    );
  }
}
export async function body<T>(
  request: Request,
  schema: ZodType<T>,
): Promise<T> {
  if (!request.headers.get('content-type')?.includes('application/json'))
    throw new AppError(415, 'Send JSON to this endpoint.');
  // Enforce the actual body size, even when Content-Length is absent or incorrect.
  const reader = request.body?.getReader();
  if (!reader) throw new AppError(400, 'A request body is required.');
  let bytes = 0;
  const chunks: Uint8Array[] = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.length;
    if (bytes > 40_000) {
      await reader.cancel();
      throw new AppError(413, 'That message is too long.');
    }
    chunks.push(value);
  }
  try {
    return schema.parse(JSON.parse(Buffer.concat(chunks).toString('utf8')));
  } catch (e) {
    if (e instanceof SyntaxError)
      throw new AppError(400, 'The request could not be read.');
    throw e;
  }
}
