import { describe, expect, it } from 'vitest';
import { SKILLS } from '../../game/features';
import { ACTIVITIES, WORLD_SKILLS, findActivity } from './registry';

// The registry is files nobody lists by hand, so these are the checks a list
// would have made: every activity belongs to a real skill, none share an id,
// and each has its words in both languages (in any of the world's catalogs).

type Catalog = Record<string, string>;
const merge = (files: Record<string, { default: Catalog }>): Catalog => Object.assign({}, ...Object.values(files).map((m) => m.default));
const en = merge(import.meta.glob<{ default: Catalog }>('../../i18n/messages/en/world*.ts', { eager: true }));
const vi = merge(import.meta.glob<{ default: Catalog }>('../../i18n/messages/vi/world*.ts', { eager: true }));

describe('activity registry', () => {
  it('finds every activity file', () => {
    expect(ACTIVITIES.length).toBeGreaterThanOrEqual(19);
  });
  it('gives each activity its own id', () => {
    const ids = ACTIVITIES.flatMap((a) => [a.id, ...(a.modes ?? []).map((m) => m.id).filter((m) => m !== a.id)]);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('names each mode in English and Vietnamese', () => {
    const missing = ACTIVITIES.flatMap((a) => (a.modes ?? []).map((m) => m.nameId)).filter((id) => !(id in en) || !(id in vi));
    expect(missing).toEqual([]);
  });
  it('opens a mode by its id, in its activity', () => {
    expect(findActivity('ipa-practice')).toMatchObject({ activity: { id: 'ipa' }, mode: 'ipa-practice' });
    expect(findActivity('ipa')?.mode).toBeUndefined();
  });
  it('puts each activity under a skill that exists', () => {
    const skills = new Set(SKILLS.map((s) => s.id));
    expect(ACTIVITIES.filter((a) => !skills.has(a.skill)).map((a) => a.id)).toEqual([]);
  });
  it('names each activity in English and Vietnamese', () => {
    const missing = ACTIVITIES.flatMap((a) => [a.nameId, a.blurbId]).filter((id) => !(id in en) || !(id in vi));
    expect(missing).toEqual([]);
  });
  it('lists a skill’s activities in their order', () => {
    for (const s of WORLD_SKILLS) {
      const orders = s.activities.map((a) => a.order);
      expect(orders).toEqual([...orders].sort((x, y) => x - y));
    }
  });
  it('keeps every speaking activity in the speaking room', () => {
    // One place to practise speaking: a card elsewhere is how they got lost.
    const speaking = ACTIVITIES.filter((a) => a.skill === 'speaking');
    expect(speaking.map((a) => a.id)).toEqual(expect.arrayContaining(['dialogue', 'ielts-speaking', 'speak', 'speak-friend']));
    expect(speaking.filter((a) => a.place !== 'Sân khấu cải lương').map((a) => a.id)).toEqual([]);
  });
  it('keeps every listening activity on the dragon boat', () => {
    const listening = ACTIVITIES.filter((a) => a.skill === 'listening');
    expect(listening.map((a) => a.id)).toEqual(expect.arrayContaining(['podcast', 'dictation']));
    expect(listening.filter((a) => a.place !== 'Thuyền rồng').map((a) => a.id)).toEqual([]);
  });
  it('keeps every writing activity at Văn Miếu', () => {
    const writing = ACTIVITIES.filter((a) => a.skill === 'writing');
    expect(writing.map((a) => a.id)).toEqual(expect.arrayContaining(['improve']));
    expect(writing.filter((a) => a.place !== 'Văn Miếu').map((a) => a.id)).toEqual([]);
  });
  it('gives grammar a skill of its own, at Quốc Học', () => {
    // It was a card under Writing, where people couldn't find it.
    const grammar = ACTIVITIES.filter((a) => a.skill === 'grammar');
    expect(grammar.map((a) => a.id).sort()).toEqual(['grammar', 'grammar-practice', 'mistakes']);
    expect(grammar.filter((a) => a.place !== 'Quốc Học').map((a) => a.id)).toEqual([]);
  });
  it('keeps every vocabulary activity, collections included, at Tàng Thư Lâu', () => {
    const vocabulary = ACTIVITIES.filter((a) => a.skill === 'vocabulary');
    expect(vocabulary.map((a) => a.id)).toEqual(expect.arrayContaining(['learn', 'review', 'collections']));
    expect(vocabulary.filter((a) => a.place !== 'Tàng Thư Lâu').map((a) => a.id)).toEqual([]);
  });
  it('finds an activity with its skill', () => {
    expect(findActivity('podcast')?.skill.id).toBe('listening');
    expect(findActivity('nope')).toBeNull();
  });
});

describe('keepers', () => {
  it('gives every skill a keeper, named in both languages', async () => {
    const { KEEPERS } = await import('./keepers');
    for (const s of SKILLS) {
      expect(KEEPERS[s.id], s.id).toBeDefined();
      expect(en[KEEPERS[s.id].nameId], s.id).toBeDefined();
      expect(vi[KEEPERS[s.id].nameId], s.id).toBeDefined();
    }
  });
});
