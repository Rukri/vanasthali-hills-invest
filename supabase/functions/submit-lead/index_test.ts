import { assert, assertEquals } from 'jsr:@std/assert@1';
import { leadSubmissionSchema } from '../_shared/lead-validation.ts';

Deno.test('monthly and festival WhatsApp consent are recorded independently', () => {
  const parsed = leadSubmissionSchema.safeParse({
    fullName: 'Test Lead',
    phone: '+91 98765 43210',
    email: '',
    inquiryType: 'buy',
    plotSizeSqYards: 300,
    monthlyUpdatesOptIn: true,
    festivalGreetingsOptIn: false,
  });

  assert(parsed.success);
  assertEquals(parsed.data.monthlyUpdatesOptIn, true);
  assertEquals(parsed.data.festivalGreetingsOptIn, false);
});

Deno.test('lead submission rejects an invalid phone number', () => {
  const parsed = leadSubmissionSchema.safeParse({
    fullName: 'Test Lead',
    phone: 'not-a-phone',
    inquiryType: 'sell',
    monthlyUpdatesOptIn: false,
    festivalGreetingsOptIn: false,
  });

  assertEquals(parsed.success, false);
});