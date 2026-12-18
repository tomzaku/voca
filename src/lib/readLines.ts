/** Reads a JSON-lines body, handing each line to `onLine` as it arrives; resolves to the last one. */
export async function readLines(response: Response, onLine: (line: unknown) => void): Promise<unknown> {
  if (!response.body) return null;
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  let last: unknown = null;
  const take = (line: string) => {
    if (!line.trim()) return;
    try { last = JSON.parse(line); } catch { return; }
    onLine(last);
  };
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    lines.forEach(take);
  }
  take(buffer);
  return last;
}
