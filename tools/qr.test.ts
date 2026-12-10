import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { qrSvg } from './qr.ts';

it('qr.svg ist aktuell (npm run qr nach Änderungen)', async () => {
  // git kann unter Windows CRLF auschecken
  expect(readFileSync(new URL('../public/qr.svg', import.meta.url), 'utf8').replace(/\r\n/g, '\n')).toBe(await qrSvg());
});
