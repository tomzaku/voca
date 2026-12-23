import { describe, expect, it } from 'vitest';
import { isSigned, sign, signedText } from './payos';

// The worked example from payOS's docs, its published demo key included:
// https://payos.vn/docs/tich-hop-webhook/kiem-tra-du-lieu-voi-signature/
const KEY = '1a54716c8f0efb2744fb28b6e38b25da7f67a925d98bc1c18bd8faaecadd7675';
const SIGNATURE = '412e915d2871504ed31be63c8f62a149a4410d34c4c42affc9006ef9917eaa03';
const DATA = {
  orderCode: 123, amount: 3000, description: 'VQRIO123', accountNumber: '12345678', reference: 'TF230204212323',
  transactionDateTime: '2023-02-04 18:25:00', currency: 'VND', paymentLinkId: '124c33293c43417ab7879e14c8d9eb18',
  code: '00', desc: 'Thành công', counterAccountBankId: '', counterAccountBankName: '', counterAccountName: '',
  counterAccountNumber: '', virtualAccountName: '', virtualAccountNumber: '',
};

describe('payOS signatures', () => {
  it('matches the example in their docs', async () => {
    expect(await sign(DATA, KEY)).toBe(SIGNATURE);
    expect(await isSigned(DATA, SIGNATURE, KEY)).toBe(true);
  });

  it('refuses changed data, another key, and things that aren’t signatures', async () => {
    expect(await isSigned({ ...DATA, amount: 99000 }, SIGNATURE, KEY)).toBe(false);
    expect(await isSigned(DATA, SIGNATURE, 'other')).toBe(false);
    for (const bad of [undefined, null, '', 'zz', SIGNATURE.slice(2), 5]) expect(await isSigned(DATA, bad, KEY)).toBe(false);
  });

  it('writes null as empty', () => {
    expect(signedText({ b: null, a: 1 })).toBe('a=1&b=');
  });
});
