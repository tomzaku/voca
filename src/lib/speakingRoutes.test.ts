import { describe, expect, it } from 'vitest';
import { speakingAddress } from './speakingRoutes';
import { activeSection, isItemOpen, NAV_SECTIONS } from './navSections';
import { visitMatches, type PlanTask } from './course';

const at = (tab?: string, id?: string, query = '') => {
  const { pathname, search } = speakingAddress(tab, id, new URLSearchParams(query));
  return pathname + (search ? `?${search}` : '');
};

describe('speakingAddress', () => {
  it('leaves a good address alone', () => {
    expect(at('ielts')).toBe('/speaking/ielts');
    expect(at('ielts', 'ielts-p2-g1-01')).toBe('/speaking/ielts/ielts-p2-g1-01');
    expect(at('conversation', 'sp-1')).toBe('/speaking/conversation/sp-1');
    expect(at('video', undefined, 'v=abc&mode=karaoke')).toBe('/speaking/video?v=abc&mode=karaoke');
  });

  it('keeps old links working', () => {
    expect(at()).toBe('/speaking/conversation');
    expect(at(undefined, undefined, 'tab=ielts')).toBe('/speaking/ielts');
    expect(at(undefined, undefined, 'text=hello')).toBe('/speaking/read?text=hello');
    expect(at('dialogue', undefined, 'd=dlg-1')).toBe('/speaking/dialogue/dlg-1');
    expect(at(undefined, undefined, 'tab=dialogue&d=dlg-1')).toBe('/speaking/dialogue/dlg-1');
  });

  it('drops what means nothing', () => {
    expect(at('nope')).toBe('/speaking/conversation');
    expect(at('read', 'dlg-1')).toBe('/speaking/read');
    expect(at('dialogue', undefined, 'd=')).toBe('/speaking/dialogue');
  });
});

describe('an open conversation still counts as its page', () => {
  const path = '/speaking/ielts/ielts-p2-g1-01';
  it('in the rail', () => {
    expect(activeSection(path)?.id).toBe(activeSection('/speaking/ielts')?.id);
    const lit = NAV_SECTIONS.flatMap((s) => s.items).filter((i) => isItemOpen(i, path, ''));
    expect(lit.map((i) => i.to)).toEqual(['/speaking/ielts']);
  });
  it('for the plan', () => {
    const task = { key: 'ielts-speaking', skill: 'speaking', labelId: 'x', name: 'x', path: '/speaking/ielts' } as PlanTask;
    expect(visitMatches(task, path, null)).toBe(true);
    expect(visitMatches(task, '/speaking/ielts-other', null)).toBe(false);
  });
});
