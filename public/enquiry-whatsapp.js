export function buildEnquiryWhatsAppLink(details, recipient) {
  const name = String(details.fullName || '').trim();
  const phone = String(details.phone || '').trim();
  const digits = phone.replace(/\D/g, '');
  if (!name || name.length > 100) throw new Error('Enter your name (up to 100 characters).');
  if (!/^\+?[\d\s().-]+$/.test(phone) || digits.length < 8 || digits.length > 15) {
    throw new Error('Enter a phone number with 8 to 15 digits.');
  }
  if (details.website) throw new Error('Please check your details and try again.');
  const interests = { buy: 'Buying a plot', sell: 'Selling my plot', general: 'Exploring the area' };
  if (!Object.hasOwn(interests, details.inquiryType)) throw new Error('Choose your interest.');
  const area = details.plotSizeSqYards;
  if (area && (!Number.isInteger(Number(area)) || Number(area) < 1 || Number(area) > 100000)) {
    throw new Error('Enter a plot area between 1 and 100,000 sq.yd.');
  }
  const date = details.preferredVisitDate;
  if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`)) || new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) !== date)) {
    throw new Error('Enter a valid preferred visit date.');
  }
  const optedIn = (value) => value === 'on' || value === true;
  const message = [
    'Hi, I’d like to enquire about Vanasthali Hills.',
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Interest: ${interests[details.inquiryType]}`,
    ...(area ? [`Plot area: ${area} sq.yd`] : []),
    ...(date ? [`Preferred visit date: ${date}`] : []),
    `Relevant sale updates: ${optedIn(details.saleUpdatesOptIn) ? 'Yes, opted in' : 'No, not opted in'}`,
    `Festival greetings: ${optedIn(details.festivalGreetingsOptIn) ? 'Yes, opted in' : 'No, not opted in'}`,
    'Please reply personally on WhatsApp. Send only the optional updates I selected.',
  ].join('\n');
  return `https://wa.me/${recipient}?text=${encodeURIComponent(message)}`;
}
