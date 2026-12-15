import { assert, assertEquals } from 'jsr:@std/assert@1';
import { leadSubmissionSchema } from '../_shared/lead-validation.ts';

Deno.test('sale updates and festival WhatsApp consent are recorded independently', () => {
  const parsed = leadSubmissionSchema.safeParse({
    fullName: 'Test Lead',
    phone: '+91 98765 43210',
    email: '',
    inquiryType: 'buy',
    plotSizeSqYards: 300,
    saleUpdatesOptIn: true,
    festivalGreetingsOptIn: false,
  });

  assert(parsed.success);
  assertEquals(parsed.data.saleUpdatesOptIn, true);
  assertEquals(parsed.data.festivalGreetingsOptIn, false);
});

Deno.test('lead submission rejects an invalid phone number', () => {
  const parsed = leadSubmissionSchema.safeParse({
    fullName: 'Test Lead',
    phone: 'not-a-phone',
    inquiryType: 'sell',
    saleUpdatesOptIn: false,
    festivalGreetingsOptIn: false,
  });

  assertEquals(parsed.success, false);
});

Deno.test('no update consent is assumed when a person only submits an enquiry', () => {
  const parsed = leadSubmissionSchema.parse({ fullName: 'Test Lead', phone: '+91 98765 43210', inquiryType: 'general' });
  assertEquals(parsed.saleUpdatesOptIn, false);
  assertEquals(parsed.festivalGreetingsOptIn, false);
});

Deno.test('festival greetings do not opt someone into sale updates', () => {
  const parsed = leadSubmissionSchema.parse({ fullName: 'Test Lead', phone: '+91 98765 43210', inquiryType: 'buy', festivalGreetingsOptIn: true });
  assertEquals(parsed.saleUpdatesOptIn, false);
  assertEquals(parsed.festivalGreetingsOptIn, true);
});