// Run: node scripts/check-parseQR.mjs
import assert from 'node:assert/strict';

import { parseQR } from '../src/utils/parseQR.js';

const wifi = parseQR('WIFI:T:WPA;S:My\\;Net;P:secret;;');
assert.equal(wifi.type, 'WIFI');
assert.equal(wifi.copy.value, 'secret');
assert.match(wifi.display, /My;Net/);

assert.equal(parseQR('https://example.com/a').action.url, 'https://example.com/a');
assert.equal(parseQR('https://example.com/a').label, 'Link to: example.com');

assert.equal(parseQR('tel:+905551112233').action.url, 'tel:+905551112233');

const mail = parseQR('MATMSG:TO:a@b.com;SUB:Hi;BODY:Yo there;;');
assert.equal(mail.action.url, 'mailto:a@b.com?subject=Hi&body=Yo%20there');
assert.equal(mail.display, 'a@b.com');

const sms = parseQR('SMSTO:+123:hello: world');
assert.equal(sms.action.url, 'sms:+123&body=hello%3A%20world');

assert.equal(parseQR('geo:41.01,28.97').action.url, 'https://maps.apple.com/?ll=41.01,28.97&q=41.01,28.97');

const vcard = parseQR('BEGIN:VCARD\nVERSION:3.0\nFN:Ada Lovelace\nTEL;TYPE=CELL:+4412\nEND:VCARD');
assert.equal(vcard.type, 'CONTACT');
assert.equal(vcard.action.url, 'tel:+4412');
assert.match(vcard.display, /Ada Lovelace/);

const mecard = parseQR('MECARD:N:Doe,John;EMAIL:j@d.com;;');
assert.equal(mecard.action.url, 'mailto:j@d.com');

assert.equal(parseQR('c64dc337|R7B').type, 'TEXT');

console.log('parseQR: all checks passed');
