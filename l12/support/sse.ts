export function parseSseJsonEvents<T>(body: Buffer | string): T[] {
  const text = Buffer.isBuffer(body) ? body.toString('utf8') : body;
  const eventBlocks = text.split(/\r?\n\r?\n/);

  return eventBlocks.flatMap((block) => {
    const dataLines = block
      .split(/\r?\n/)
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice('data:'.length));

    if (dataLines.length === 0) {
      return [];
    }

    return JSON.parse(dataLines.join('\n')) as T;
  });
}
