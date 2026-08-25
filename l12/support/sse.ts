export function parseSseJsonEvents<T>(body: Buffer | string): T[] {
  const text = Buffer.isBuffer(body) ? body.toString('utf8') : body;
  const eventBlocks = text.split(/\r?\n\r?\n/);

  return eventBlocks.flatMap((block, blockIndex) => {
    const dataLines = block
      .split(/\r?\n/)
      .filter((line) => line.startsWith('data:'))
      .map((line) => stripDataPrefix(line));

    if (dataLines.length === 0) {
      return [];
    }

    const payload = dataLines.join('\n');

    try {
      return JSON.parse(payload) as T;
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to parse SSE JSON event ${blockIndex + 1}: ${reason}. Payload: ${payload}`);
    }
  });
}

export function findDoneEvents<T extends { done: boolean }>(events: readonly T[]): T[] {
  return events.filter((event) => event.done);
}

export function findFinalDoneEvent<T extends { done: boolean }>(events: readonly T[]): T {
  const finalEvent = events.at(-1);

  if (!finalEvent || !finalEvent.done) {
    throw new Error('SSE stream does not end with done=true');
  }

  return finalEvent;
}

function stripDataPrefix(line: string): string {
  const value = line.slice('data:'.length);

  return value.startsWith(' ') ? value.slice(1) : value;
}
