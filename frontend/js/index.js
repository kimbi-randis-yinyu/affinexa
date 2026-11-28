/**
 * index.js — Landing page script
 * Loads featured products and subscriptions on the homepage.
 */

document.addEventListener('DOMContentLoaded', async () => {
  await loadFeaturedProducts();
  await loadFeaturedSubscriptions();
});

async function loadFeaturedProducts() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;
  try {
    const data = await productsAPI.getAll('?limit=4');
    const products = data.products || data;
    grid.innerHTML = Array.isArray(products) && products.length
      ? products.slice(0, 4).map(renderProductCard).join('')
      : getFallbackProducts().map(renderProductCard).join('');
  } catch (error) {
    grid.innerHTML = getFallbackProducts().map(renderProductCard).join('');
  }
}

async function loadFeaturedSubscriptions() {
  const grid = document.getElementById('subscriptions-grid');
  if (!grid) return;
  try {
    const data = await subscriptionsAPI.getAll('?limit=4');
    const subscriptions = data.subscriptions || data;
    grid.innerHTML = Array.isArray(subscriptions) && subscriptions.length
      ? subscriptions.slice(0, 4).map(renderSubscriptionCard).join('')
      : getFallbackSubscriptions().map(renderSubscriptionCard).join('');
  } catch (error) {
    grid.innerHTML = getFallbackSubscriptions().map(renderSubscriptionCard).join('');
  }
}

/** Create a product card HTML element */
function renderProductCard(product) {
  return `
    <article class="card card--product">
      <div class="card__visual">${product.imageUrl ? `<img src="${product.imageUrl}" alt="${product.name}" />` : '<span>AP</span>'}</div>
      <div class="card__body">
        <span class="card__category">${product.category || 'Popular'}</span>
        <h3 class="card__title">${product.name}</h3>
        <p class="card__description">${product.description || 'A curated product from our affiliate marketplace.'}</p>
        <div class="card__bottom">
          <strong>$${Number(product.price || 0).toFixed(2)}</strong>
          <span>${product.commissionRate || 10}% commission</span>
        </div>
      </div>
      <a class="card__action" href="pages/product-detail.html?id=${product._id || ''}">View product</a>
    </article>`;
}

/** Create a subscription card HTML element */
function renderSubscriptionCard(sub) {
  const isAvailable = /^[a-f\d]{24}$/i.test(sub._id || '');
  return `
    <article class="subscription-card" style="--card-accent:${sub.category === 'music' ? '#3edb74' : sub.category === 'ai' ? '#32c59e' : '#ef5b67'}">
      <div class="subscription-card__top">
        <div class="provider-logo">${(sub.provider || sub.name).charAt(0)}</div>
        <span class="subscription-card__badge">${sub.category === 'ai' ? 'AI TOOLS' : (sub.category || 'STREAMING').toUpperCase()}</span>
      </div>
      <h2>${sub.name}</h2>
      <div class="subscription-card__price">$${Number(sub.price || 0).toFixed(2)}<span>/month</span></div>
      <ul>${(sub.features || ['HD Quality', '2 Screens', 'Cancel anytime']).map(feature => `<li>${feature}</li>`).join('')}</ul>
      <a class="subscription-card__button" href="${isAvailable ? `pages/subscription-detail.html?id=${encodeURIComponent(sub._id)}` : 'pages/subscriptions.html'}">${isAvailable ? 'View subscription' : 'Explore marketplace'}</a>
    </article>`;
}

function getFallbackProducts() {
  return [
    { _id: '1', name: 'Wireless Headphones', category: 'Audio', price: 79, commissionRate: 12, description: 'Premium sound with active noise cancellation.' },
    { _id: '2', name: 'Smart Fitness Watch', category: 'Fitness', price: 129, commissionRate: 15, description: 'Health tracking built for everyday movement.' },
    { _id: '3', name: 'Creator Desk Lamp', category: 'Lifestyle', price: 49, commissionRate: 10, description: 'Bright, adjustable studio lighting.' },
  ];
}

function getFallbackSubscriptions() {
  return [
    { _id: 'netflix', name: 'Netflix Standard', provider: 'Netflix', price: 14.99, category: 'streaming' },
    { _id: 'chatgpt', name: 'ChatGPT Plus', provider: 'ChatGPT', price: 20, category: 'ai' },
    { _id: 'canal', name: 'Canal+', provider: 'Canal+', price: 24.99, category: 'streaming' },
    { _id: 'spotify', name: 'Spotify Premium', provider: 'Spotify', price: 9.99, category: 'music' },
  ];
}
