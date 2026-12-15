import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { notifyOwner } from 'npm:@lovable.dev/email-js@0.12.0';
import { leadSubmissionSchema } from '../_shared/lead-validation.ts';

const jsonHeaders = { ...corsHeaders, 'Content-Type': 'application/json' };

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed.' }), {
      status: 405,
      headers: jsonHeaders,
    });
  }

  try {
    const body: unknown = await request.json();
    const parsed = leadSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: 'Please check the form details and try again.' }), {
        status: 400,
        headers: jsonHeaders,
      });
    }

    if (parsed.data.website && parsed.data.website.length > 0) {
      return new Response(JSON.stringify({ error: 'Please check the form details and try again.' }), {
        status: 400,
        headers: jsonHeaders,
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!supabaseUrl || !serviceRoleKey) {
      console.error('Lead submission storage is not configured.');
      return new Response(JSON.stringify({ error: 'The form is temporarily unavailable. Please contact us on WhatsApp.' }), {
        status: 503,
        headers: jsonHeaders,
      });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const timestamp = new Date().toISOString();
    const { data, error } = await adminClient
      .from('lead_submissions')
      .insert({
        full_name: parsed.data.fullName,
        phone: parsed.data.phone.replace(/\s+/g, ' ').trim(),
        email: parsed.data.email?.trim() || null,
        inquiry_type: parsed.data.inquiryType,
        plot_size_sq_yards: parsed.data.plotSizeSqYards ?? null,
        preferred_visit_date: parsed.data.preferredVisitDate || null,
        sale_updates_opt_in: parsed.data.saleUpdatesOptIn,
        sale_updates_consent_at: parsed.data.saleUpdatesOptIn ? timestamp : null,
        festival_greetings_opt_in: parsed.data.festivalGreetingsOptIn,
        festival_greetings_consent_at: parsed.data.festivalGreetingsOptIn ? timestamp : null,
        consent_version: '2026-12-14-manual-v2',
      })
      .select('id')
      .single();

    if (error || !data) {
      console.error('Lead submission insert failed:', error?.message ?? 'No row returned');
      return new Response(JSON.stringify({ error: 'We could not save your inquiry. Please try again.' }), {
        status: 500,
        headers: jsonHeaders,
      });
    }

    const notification = await notifyOwner(
      {
        subject: 'New Vanasthali Hills enquiry',
        text: `Name: ${parsed.data.fullName}\nPhone: ${parsed.data.phone}\nInterest: ${parsed.data.inquiryType}\nSale updates: ${parsed.data.saleUpdatesOptIn ? 'Opted in' : 'Not opted in'}\nFestival greetings: ${parsed.data.festivalGreetingsOptIn ? 'Opted in' : 'Not opted in'}\n\nView enquiries in your website’s Owner sign-in page. Follow-up is manual only.`,
        ...(parsed.data.email ? { replyTo: parsed.data.email } : {}),
      },
      { apiKey: Deno.env.get('LOVABLE_API_KEY'), idempotencyKey: `lead-${data.id}` },
    );
    console.log('owner notification', JSON.stringify(notification));

    return new Response(JSON.stringify({ ok: true, submissionId: data.id }), {
      status: 201,
      headers: jsonHeaders,
    });
  } catch (error) {
    console.error('Lead submission request failed:', error instanceof Error ? error.message : 'Unexpected error');
    return new Response(JSON.stringify({ error: 'We could not save your inquiry. Please try again.' }), {
      status: 500,
      headers: jsonHeaders,
    });
  }
});