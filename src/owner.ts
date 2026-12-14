import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import './owner.css';

type Lead = Tables<'lead_submissions'>;
type ViewName = 'loading' | 'auth' | 'denied' | 'app';

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const views: Record<ViewName, HTMLElement> = {
  loading: byId('loading-view'),
  auth: byId('auth-view'),
  denied: byId('denied-view'),
  app: byId('app-view'),
};
const loginForm = byId<HTMLFormElement>('owner-login');
const loginEmail = byId<HTMLInputElement>('owner-email');
const loginButton = byId<HTMLButtonElement>('login-button');
const loginStatus = byId('login-status');
const leadList = byId('lead-list');
const leadCount = byId('lead-count');
const leadFilter = byId<HTMLSelectElement>('lead-filter');
const deniedMessage = byId('denied-message');

let leads: Lead[] = [];
let loading = false;

function showView(name: ViewName) {
  Object.entries(views).forEach(([key, element]) => {
    element.hidden = key !== name;
  });
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

function inquiryLabel(type: string) {
  if (type === 'buy') return 'Buyer';
  if (type === 'sell') return 'Seller';
  return 'General enquiry';
}

function appendDetail(parent: HTMLElement, label: string, value: string) {
  const detail = document.createElement('div');
  detail.className = 'lead-detail';
  const term = document.createElement('span');
  term.textContent = label;
  const detailValue = document.createElement('strong');
  detailValue.textContent = value;
  detail.append(term, detailValue);
  parent.append(detail);
}

function appendPreference(parent: HTMLElement, label: string, optedIn: boolean) {
  const preference = document.createElement('span');
  preference.className = optedIn ? 'preference preference--opted' : 'preference';
  preference.textContent = optedIn ? `${label} opted in` : `No ${label.toLowerCase()}`;
  parent.append(preference);
}

function createLeadCard(lead: Lead) {
  const card = document.createElement('article');
  card.className = 'lead-card';

  const header = document.createElement('div');
  header.className = 'lead-header';
  const headingGroup = document.createElement('div');
  const heading = document.createElement('h2');
  heading.textContent = lead.full_name;
  const date = document.createElement('p');
  date.className = 'lead-date';
  date.textContent = formatDate(lead.created_at);
  headingGroup.append(heading, date);
  const intent = document.createElement('span');
  intent.className = 'intent-badge';
  intent.textContent = inquiryLabel(lead.inquiry_type);
  header.append(headingGroup, intent);

  const details = document.createElement('div');
  details.className = 'lead-details';
  appendDetail(details, 'Phone', lead.phone);
  appendDetail(details, 'Email', lead.email || 'Not provided');
  appendDetail(details, 'Plot area', lead.plot_size_sq_yards ? `${lead.plot_size_sq_yards.toLocaleString('en-IN')} sq.yd` : 'Not provided');
  appendDetail(details, 'Preferred visit', lead.preferred_visit_date || 'Not provided');
  appendDetail(details, 'Sale consent recorded', lead.sale_updates_consent_at ? formatDate(lead.sale_updates_consent_at) : 'Not opted in');
  appendDetail(details, 'Greeting consent recorded', lead.festival_greetings_consent_at ? formatDate(lead.festival_greetings_consent_at) : 'Not opted in');

  const preferences = document.createElement('div');
  preferences.className = 'preferences';
  appendPreference(preferences, 'Sale updates', lead.sale_updates_opt_in);
  appendPreference(preferences, 'Festival greetings', lead.festival_greetings_opt_in);

  const followUpRule = document.createElement('p');
  followUpRule.className = 'follow-up-rule';
  followUpRule.textContent = lead.sale_updates_opt_in || lead.festival_greetings_opt_in
    ? 'You may reply to the enquiry and manually send only the selected updates.'
    : 'Reply to this enquiry only. Do not send promotional updates or greetings.';

  const digits = lead.phone.replace(/\D/g, '');
  const message = `Hi ${lead.full_name}, thank you for your Vanasthali Hills enquiry. I’m following up personally about your interest.`;
  const whatsapp = document.createElement('a');
  whatsapp.className = 'button whatsapp-link';
  whatsapp.href = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  whatsapp.target = '_blank';
  whatsapp.rel = 'noopener noreferrer';
  whatsapp.textContent = 'Reply on WhatsApp';
  whatsapp.setAttribute('aria-label', `Reply to ${lead.full_name} on WhatsApp`);

  card.append(header, details, preferences, followUpRule, whatsapp);
  return card;
}

function renderLeads() {
  const filter = leadFilter.value;
  const filtered = leads.filter((lead) => {
    if (filter === 'sale') return lead.sale_updates_opt_in;
    if (filter === 'festival') return lead.festival_greetings_opt_in;
    if (filter === 'buy' || filter === 'sell') return lead.inquiry_type === filter;
    return true;
  });

  leadList.replaceChildren();
  leadCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'enquiry' : 'enquiries'}`;
  if (filtered.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = leads.length === 0 ? 'No enquiries yet. New submissions will appear here.' : 'No enquiries match this filter.';
    leadList.append(empty);
    return;
  }
  filtered.forEach((lead) => leadList.append(createLeadCard(lead)));
}

async function loadOwner() {
  if (loading) return;
  loading = true;
  showView('loading');
  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      showView('auth');
      return;
    }

    const { data: isOwner, error: roleError } = await supabase.rpc('has_role', {
      _user_id: user.id,
      _role: 'admin',
    });
    if (roleError) {
      deniedMessage.textContent = 'We could not verify owner access. Please sign out and try again.';
      showView('denied');
      return;
    }
    if (!isOwner) {
      deniedMessage.textContent = 'Sign out and use the approved owner email.';
      showView('denied');
      return;
    }

    const { data, error } = await supabase
      .from('lead_submissions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);
    showView('app');
    if (error) {
      leads = [];
      leadList.replaceChildren();
      leadCount.textContent = '';
      const message = document.createElement('p');
      message.className = 'empty-state';
      message.textContent = 'We could not load enquiries. Please use Refresh to try again.';
      leadList.append(message);
      return;
    }
    leads = data ?? [];
    renderLeads();
  } finally {
    loading = false;
  }
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!loginForm.reportValidity()) return;
  loginButton.disabled = true;
  loginStatus.dataset.state = '';
  loginStatus.textContent = 'Sending your secure sign-in link…';
  const { error } = await supabase.auth.signInWithOtp({
    email: loginEmail.value.trim(),
    options: { emailRedirectTo: `${window.location.origin}/owner.html` },
  });
  loginButton.disabled = false;
  if (error) {
    loginStatus.dataset.state = 'error';
    loginStatus.textContent = 'We could not send the sign-in link. Please try again.';
    return;
  }
  loginStatus.textContent = 'Check your email for the secure sign-in link. You can close this page.';
});

async function signOut() {
  await supabase.auth.signOut();
  loginForm.reset();
  loginStatus.textContent = '';
  showView('auth');
}

byId('sign-out-button').addEventListener('click', () => void signOut());
byId('denied-sign-out').addEventListener('click', () => void signOut());
byId('refresh-button').addEventListener('click', () => void loadOwner());
leadFilter.addEventListener('change', renderLeads);

supabase.auth.onAuthStateChange((event) => {
  if (event === 'SIGNED_OUT') {
    showView('auth');
    return;
  }
  if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
    window.setTimeout(() => void loadOwner(), 0);
  }
});

void loadOwner();
