import { describe, expect, it } from 'vitest';
import { autoSpeakOnAnswer } from './widgetConfig';

describe('autoSpeakOnAnswer', () => {
  it('follows the host when it says on or off, whatever Voca’s own setting is', () => {
    expect(autoSpeakOnAnswer('?tab=word&autoSpeak=1', 'false')).toBe(true);
    expect(autoSpeakOnAnswer('?autoSpeak=true', null)).toBe(true);
    expect(autoSpeakOnAnswer('?autoSpeak=0', 'true')).toBe(false);
  });

  it('falls back to Voca’s own setting when the host says nothing, or something unreadable', () => {
    expect(autoSpeakOnAnswer('?tab=word', 'true')).toBe(true);
    expect(autoSpeakOnAnswer('', null)).toBe(false);
    expect(autoSpeakOnAnswer('?autoSpeak=maybe', 'true')).toBe(true);
  });
});
