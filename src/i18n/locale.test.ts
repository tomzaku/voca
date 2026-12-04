import { describe, expect, it } from 'vitest';
import { localeFromTag, pickLocale } from './locale';

describe('localeFromTag', () => {
  it('reads a language tag with or without a region', () => {
    expect(localeFromTag('vi-VN')).toBe('vi');
    expect(localeFromTag('vi')).toBe('vi');
    expect(localeFromTag('en-US')).toBe('en');
    expect(localeFromTag('EN')).toBe('en');
  });

  it('ignores a language Voca has no interface for', () => {
    expect(localeFromTag('fr-FR')).toBeNull();
    expect(localeFromTag('video')).toBeNull();
    expect(localeFromTag(null)).toBeNull();
  });
});

describe('pickLocale', () => {
  it('?lang= from an embedding app wins over the saved choice', () => {
    expect(pickLocale('?tab=word&lang=vi-VN', 'en', ['en-US'])).toBe('vi');
    expect(pickLocale('?lang=en-US', 'vi', ['vi-VN'])).toBe('en');
  });

  it('with no ?lang=, the saved choice, then the browser', () => {
    expect(pickLocale('?tab=word', 'vi', ['en-US'])).toBe('vi');
    expect(pickLocale('', null, ['en-GB', 'vi-VN'])).toBe('vi');
    expect(pickLocale('', null, ['en-US'])).toBe('en');
  });

  it('a ?lang= Voca has no interface for falls through', () => {
    expect(pickLocale('?lang=fr-FR', 'vi', [])).toBe('vi');
  });
});
