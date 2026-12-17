// Public browser configuration. Never put a secret or service_role key here.
window.TOYGO_REVIEW_CONFIG = Object.freeze({
  url: 'https://zrhiqmeehvbsjmgcrmdm.supabase.co',
  publishableKey: 'sb_publishable_HewE3OS81Xig-D3NJW2z9g_3ZiZVVl0'
});

let toygoClient;
function toygoSupabase() {
  const config = window.TOYGO_REVIEW_CONFIG;
  return toygoClient ??= window.supabase.createClient(config.url, config.publishableKey, {
    auth: {storageKey: 'toygo-review-auth-v1', detectSessionInUrl: false}
  });
}
