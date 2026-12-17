import { describe, expect, it } from 'vitest';
import { holdsModel } from './modelCache';

describe('holdsModel', () => {
  it('finds a model by one of its files', () => {
    const urls = ['https://huggingface.co/onnx-community/whisper-tiny.en/resolve/main/config.json'];
    expect(holdsModel(urls, 'onnx-community/whisper-tiny.en')).toBe(true);
  });

  it('doesn’t take a model whose name starts the same for another', () => {
    const urls = ['https://huggingface.co/onnx-community/whisper-tiny.en-v2/resolve/main/config.json'];
    expect(holdsModel(urls, 'onnx-community/whisper-tiny.en')).toBe(false);
  });
});
