/**
 * Copies `text`, saying whether it did. Dreamer's card is a cross-origin
 * iframe without clipboard permission, where only the old command works.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const box = document.createElement('textarea');
    box.value = text;
    box.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.appendChild(box);
    box.select();
    try { return document.execCommand('copy'); } catch { return false; } finally { box.remove(); }
  }
}
