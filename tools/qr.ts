import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import QRCode from 'qrcode';

export const URL_TURNIER = 'https://kaelus707.github.io/Stammtisch-Turnier/';

export function qrSvg(): Promise<string> {
  return QRCode.toString(URL_TURNIER, {
    type: 'svg',
    errorCorrectionLevel: 'M',
    margin: 2,
    color: { dark: '#000000', light: '#ffffff' },
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync('public/qr.svg', await qrSvg());
  console.log('public/qr.svg geschrieben');
}
