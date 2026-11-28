/**
 * subscriptions.js — Subscription catalog and detail page logic
 */

document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const subscriptionId = urlParams.get('id');

  if (subscriptionId) {
    loadSubscriptionDetail(subscriptionId);
  } else {
    loadAllSubscriptions();
    setupCategoryTabs();
  }
});

async function loadAllSubscriptions(category = '') {
  const grid = document.getElementById('subscriptions-grid');
  grid.innerHTML = '<div class="spinner">Loading subscriptions...</div>';

  let subscriptions = [];
  let notice = '';
  try {
    const params = category ? `?category=${encodeURIComponent(category)}` : '';
    const response = await subscriptionsAPI.getAll(params);
    subscriptions = Array.isArray(response) ? response : (response.subscriptions || []);
  } catch (error) {
    subscriptions = [];
    notice = `Showing sample offers. Connect a production API to enable purchases. ${error.message || ''}`.trim();
  }

  if (!subscriptions.length) {
    subscriptions = getPreviewSubscriptions();
    notice = notice || 'These are sample offers. Active products will appear here when the catalog is connected.';
  }

  window.marketplaceSubscriptions = Array.isArray(subscriptions) ? subscriptions : [];
  const noticeElement = document.getElementById('marketplace-notice');
  if (noticeElement) {
    noticeElement.textContent = notice;
    noticeElement.hidden = !notice;
  }
  applyMarketplaceControls();
}

function getPreviewSubscriptions() {
  return [
    { _id: 'preview-netflix', name: 'Netflix Standard', provider: 'Netflix', price: 14.99, category: 'streaming', features: ['HD streaming', '2 screens', 'Cancel anytime'] },
    { _id: 'preview-chatgpt', name: 'ChatGPT Plus', provider: 'ChatGPT', price: 20, category: 'ai', features: ['Advanced AI tools', 'Priority access', 'Cancel anytime'] },
    { _id: 'preview-canal', name: 'Canal+', provider: 'Canal+', price: 24.99, category: 'streaming', features: ['Live channels', 'On-demand content', 'Cancel anytime'] },
    { _id: 'preview-spotify', name: 'Spotify Premium', provider: 'Spotify', price: 9.99, category: 'music', features: ['Ad-free listening', 'Offline playback', 'Cancel anytime'] },
  ];
}

function renderSubscriptionCard(subscription) {
  const provider = subscription.provider || subscription.name;
  const category = subscription.category || 'other';
  const logoClass = getLogoClass(provider);
  const logoText = getLogoText(provider);
  const features = subscription.features?.length ? subscription.features : ['HD Quality', '2 Screens', 'Cancel anytime'];
  const categoryLabel = category === 'ai' ? 'AI TOOLS' : category.toUpperCase();
  const isPopular = subscription._id === 'netflix-standard';
  const canPurchase = /^[a-f\d]{24}$/i.test(String(subscription._id || ''));
  const icon = getProviderIcon(provider);

  return `
    <article class="marketplace-card" style="--card-accent:${subscription.accent || getAccent(category)}">
      <div class="marketplace-card__head">
        <div class="marketplace-card__provider">
          <div class="provider-logo ${logoClass}" aria-hidden="true">${icon}</div>
          <div>
            <span>${provider}</span>
            <small>${categoryLabel}</small>
          </div>
        </div>
        ${isPopular ? '<span class="marketplace-card__popular">Popular</span>' : ''}
      </div>
      <div class="marketplace-card__title">
        <h2>${subscription.name}</h2>
        <span>Monthly plan</span>
      </div>
      <div class="marketplace-card__price">
        <strong>$${Number(subscription.price).toFixed(2)}</strong>
        <span>/ month</span>
      </div>
      <ul class="marketplace-card__features">
        ${features.slice(0, 3).map(feature => `<li><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10l4 4 8-8"/></svg>${feature}</li>`).join('')}
      </ul>
      ${canPurchase ? `<a class="marketplace-card__button" href="checkout.html?type=subscription&id=${encodeURIComponent(subscription._id)}&name=${encodeURIComponent(subscription.name)}&price=${encodeURIComponent(subscription.price)}">
        Subscribe now
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12m-5-5l5 5-5 5"/></svg>
      </a>` : '<span class="marketplace-card__button is-disabled" aria-disabled="true">Preview offer</span>'}
    </article>
  `;
}

function getProviderIcon(provider) {
  const value = provider.toLowerCase();
  if (value.includes('netflix')) return '<span class="brand-letter">N</span>';
  if (value.includes('chatgpt')) return '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5M5.6 5.6l3.5 3.5M14.9 14.9l3.5 3.5M18.4 5.6l-3.5 3.5M9.1 14.9l-3.5 3.5"/></svg>';
  if (value.includes('canal')) return '<span class="brand-letter brand-letter--serif">C</span>';
  if (value.includes('spotify')) return '<svg viewBox="0 0 24 24"><path d="M5 9c5-2 9-1 14 1M6 13c4-1.5 8-1 12 1M7 16.5c3-1 6-.7 9.5.7"/></svg>';
  return '<span class="brand-letter">A</span>';
}

function getLogoClass(provider) {
  const value = provider.toLowerCase();
  if (value.includes('netflix')) return 'provider-logo--netflix';
  if (value.includes('chatgpt')) return 'provider-logo--openai';
  if (value.includes('canal')) return 'provider-logo--canal';
  if (value.includes('spotify')) return 'provider-logo--spotify';
  return 'provider-logo--default';
}

function getLogoText(provider) {
  if (provider.toLowerCase().includes('netflix')) return 'N';
  if (provider.toLowerCase().includes('chatgpt')) return '◎';
  if (provider.toLowerCase().includes('canal')) return 'C';
  if (provider.toLowerCase().includes('spotify')) return '◉';
  return provider.slice(0, 1).toUpperCase();
}

function getAccent(category) {
  return ({ streaming: '#ef5b67', ai: '#32c59e', music: '#3edb74', gaming: '#6f63ff' })[category] || '#6f63ff';
}

async function loadSubscriptionDetail(id) {
  const container = document.getElementById('subscription-detail-container');
  try {
    const data = await subscriptionsAPI.getById(id);
    renderSubscriptionDetail(container, data.subscription || data);
  } catch (error) {
    container.innerHTML = `
      <div class="marketplace-empty">
        <h2>Subscription unavailable</h2>
        <p>${escapeHtml(error.message || 'This offer may have been removed from the marketplace.')}</p>
        <a class="btn btn--outline" href="subscriptions.html">Back to marketplace</a>
      </div>`;
  }
}

function renderSubscriptionDetail(container, subscription) {
  if (!container) return;
  const features = subscription.features?.length ? subscription.features : ['HD Quality', '2 Screens', 'Cancel anytime'];
  container.innerHTML = `
    <div class="subscription-detail">
      <div class="subscription-detail__brand">
        <div class="provider-logo provider-logo--${getLogoClass(subscription.provider).replace('provider-logo--', '')}">${getLogoText(subscription.provider)}</div>
      </div>
      <div class="subscription-detail__content">
        <span class="card__category">${(subscription.category || 'streaming').toUpperCase()}</span>
        <h1>${subscription.name}</h1>
        <p>${subscription.description || 'Premium access with flexible monthly billing.'}</p>
        <strong class="subscription-detail__price">$${Number(subscription.price).toFixed(2)}<small>/month</small></strong>
        <ul>${features.map(feature => `<li>${feature}</li>`).join('')}</ul>
        <a class="btn btn--primary" href="checkout.html?type=subscription&id=${subscription._id || ''}&name=${encodeURIComponent(subscription.name)}&price=${subscription.price}">Subscribe now</a>
      </div>
    </div>`;
}

function setupCategoryTabs() {
  const tabs = document.querySelectorAll('#subscription-tabs .tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      applyMarketplaceControls();
    });
  });

  document.getElementById('subscription-search')?.addEventListener('input', applyMarketplaceControls);
  document.getElementById('subscription-sort')?.addEventListener('change', applyMarketplaceControls);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

function applyMarketplaceControls() {
  const grid = document.getElementById('subscriptions-grid');
  if (!grid) return;
  const activeCategory = document.querySelector('#subscription-tabs .tab.active')?.dataset.category || '';
  const query = (document.getElementById('subscription-search')?.value || '').trim().toLowerCase();
  const sort = document.getElementById('subscription-sort')?.value || 'featured';
  let subscriptions = [...(window.marketplaceSubscriptions || getFeaturedSubscriptions())];

  if (activeCategory) {
    subscriptions = subscriptions.filter(item => item.category === activeCategory);
  }
  if (query) {
    subscriptions = subscriptions.filter(item =>
      `${item.name} ${item.provider || ''} ${item.category || ''}`.toLowerCase().includes(query)
    );
  }

  if (sort === 'low') subscriptions.sort((a, b) => Number(a.price) - Number(b.price));
  if (sort === 'high') subscriptions.sort((a, b) => Number(b.price) - Number(a.price));
  if (sort === 'name') subscriptions.sort((a, b) => a.name.localeCompare(b.name));

  const count = document.getElementById('subscription-count');
  if (count) count.textContent = subscriptions.length;

  grid.innerHTML = subscriptions.length
    ? subscriptions.map(renderSubscriptionCard).join('')
    : `<div class="marketplace-empty">
        <h2>No subscriptions found</h2>
        <p>Try a different category or search term.</p>
        <button type="button" class="marketplace-card__button" id="clear-marketplace">Clear filters</button>
      </div>`;

  document.getElementById('clear-marketplace')?.addEventListener('click', () => {
    document.querySelectorAll('#subscription-tabs .tab').forEach(tab => tab.classList.toggle('active', !tab.dataset.category));
    const search = document.getElementById('subscription-search');
    if (search) search.value = '';
    applyMarketplaceControls();
  });
}
