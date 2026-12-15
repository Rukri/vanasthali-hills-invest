import assert from 'node:assert/strict';
import test from 'node:test';
import { buildEnquiryWhatsAppLink } from '../public/enquiry-whatsapp.js';
const base = { fullName: 'Test Buyer & Seller', phone: '+91 98765 43210', inquiryType: 'buy' };
const message = (input) => new URL(buildEnquiryWhatsAppLink(input, '919701740375')).searchParams.get('text');
test('enquiries target the personal WhatsApp and include every entered detail', () => {
  const input = { ...base, inquiryType: 'sell', plotSizeSqYards: '300', preferredVisitDate: '2026-12-20' };
  const url = new URL(buildEnquiryWhatsAppLink(input, '919701740375'));
  assert.equal(url.origin + url.pathname, 'https://wa.me/919701740375');
  assert.match(message(input), /Name: Test Buyer & Seller\nPhone: \+91 98765 43210\nInterest: Selling my plot\nPlot area: 300 sq.yd\nPreferred visit date: 2026-12-20/);
});
test('no promotional consent is assumed', () => {
  assert.match(message(base), /Relevant sale updates: No, not opted in\nFestival greetings: No, not opted in/);
});
test('sale consent does not imply festival consent', () => {
  assert.match(message({ ...base, saleUpdatesOptIn: 'on' }), /Relevant sale updates: Yes, opted in\nFestival greetings: No, not opted in/);
});
test('festival consent does not imply sale consent', () => {
  assert.match(message({ ...base, festivalGreetingsOptIn: 'on' }), /Relevant sale updates: No, not opted in\nFestival greetings: Yes, opted in/);
});
test('invalid details cannot create a WhatsApp draft', () => {
  for (const input of [{ phone: 'not a phone' }, { fullName: ' ' }, { inquiryType: 'other' }, { plotSizeSqYards: '-1' }, { preferredVisitDate: '2026-02-30' }]) {
    assert.throws(() => buildEnquiryWhatsAppLink({ ...base, ...input }, '919701740375'));
  }
});
