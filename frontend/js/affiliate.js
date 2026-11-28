/**
 * affiliate.js — Affiliate links management
 */

document.addEventListener('DOMContentLoaded', async () => {
  if (document.getElementById('affiliate-links-container')) {
    requireAuth();
    await loadMyAffiliateLinks();
  }

  // On product detail page — show affiliate section if logged in
  if (document.getElementById('affiliate-section') && isLoggedIn()) {
    document.getElementById('affiliate-section').removeAttribute('hidden');
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    if (productId) await loadOrGenerateLink(productId);
  }
});

async function loadMyAffiliateLinks() {
  const container = document.getElementById('affiliate-links-container');
  try {
    const data = await affiliateAPI.getMyLinks();
    const links = data.links || data || [];
    container.innerHTML = links.length ? links.map(link => {
      const url = `${window.location.origin}/api/affiliate/track/${link.code}`;
      return `<div class="affiliate-link-row">
        <div><strong>${link.product?.name || 'Affiliate offer'}</strong><small>${url}</small></div>
        <div class="metric"><span>${link.clicks || 0}</span><small>Clicks</small></div>
        <div class="metric"><span>${link.conversions || 0}</span><small>Conversions</small></div>
        <button class="btn btn--primary copy-link-row" data-link="${url}">Copy</button>
      </div>`;
    }).join('') : '<div class="empty-state">No affiliate links yet. Open a product to generate your first link.</div>';
    container.querySelectorAll('.copy-link-row').forEach(button => button.addEventListener('click', async () => {
      await navigator.clipboard.writeText(button.dataset.link);
      button.textContent = 'Copied!';
      setTimeout(() => button.textContent = 'Copy', 1200);
    }));
  } catch (error) {
    console.error('Failed to load affiliate links:', error);
  }
}

async function loadOrGenerateLink(productId) {
  try {
    const data = await affiliateAPI.generateLink({ productId });
    const trackUrl = `${window.location.origin}/api/affiliate/track/${data.code}`;
    document.getElementById('affiliate-link-input').value = trackUrl;
  } catch (error) {
    console.error('Failed to generate affiliate link:', error);
  }
}

// Copy link to clipboard
document.getElementById('copy-link-btn')?.addEventListener('click', () => {
  const input = document.getElementById('affiliate-link-input');
  if (input) {
    navigator.clipboard.writeText(input.value);
    const button = document.getElementById('copy-link-btn');
    button.textContent = 'Copied!';
    setTimeout(() => button.textContent = 'Copy', 1200);
  }
});
