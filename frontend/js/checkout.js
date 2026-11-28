/**
 * checkout.js — Loads a catalog-backed order and redirects to Stripe Checkout.
 */

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireAuth()) return;

  const params = new URLSearchParams(window.location.search);
  const itemType = params.get('type');
  const itemId = params.get('id') || '';

  if (!['product', 'subscription'].includes(itemType) || !/^[a-f\d]{24}$/i.test(itemId)) {
    showCheckoutUnavailable('This offer is a preview and is not available for checkout yet.');
    return;
  }

  let item;
  try {
    const response = itemType === 'product'
      ? await productsAPI.getById(itemId)
      : await subscriptionsAPI.getById(itemId);
    item = response.product || response.subscription;
    if (!item || !Number.isFinite(Number(item.price)) || Number(item.price) <= 0) {
      throw new Error('This offer is no longer available.');
    }
  } catch (error) {
    showCheckoutUnavailable(error.message || 'We could not load this offer. Please try again from the marketplace.');
    return;
  }

  const name = item.name;
  const price = Number(item.price);
  const summary = document.getElementById('order-summary');
  const form = document.querySelector('.payment-form');

  if (summary) {
    summary.innerHTML = `
      <h2>Order Summary</h2>
      <div class="order-item">
        <div class="order-item__logo">${escapeHtml(name.charAt(0).toUpperCase())}</div>
        <div><strong>${escapeHtml(name)}</strong><small>1 item</small></div>
        <strong>$${price.toFixed(2)}</strong>
      </div>
      <div class="order-total"><span>Total</span><strong>$${price.toFixed(2)}</strong></div>
    `;
  }

  if (form) {
    form.innerHTML = `
      <h2>Secure Payment</h2>
      <p>You’ll complete payment on Stripe’s secure checkout. Your card details are never entered on this site.</p>
      <button id="pay-btn" class="btn btn--primary btn--full" type="button">Continue to secure payment</button>
      <p class="secure-note">Secure checkout powered by Stripe</p>
    `;
  }

  document.getElementById('pay-btn')?.addEventListener('click', async () => {
    const button = document.getElementById('pay-btn');
    button.disabled = true;
    button.textContent = 'Preparing secure checkout...';
    document.getElementById('checkout-error')?.remove();

    try {
      const data = await paymentAPI.createCheckout({
        items: [{ itemType, item: itemId, name, price, quantity: 1 }],
        affiliateCode: params.get('affiliateCode') || undefined,
      });
      if (!data.url) throw new Error('Secure checkout could not be created. Please try again.');
      window.location.href = data.url;
    } catch (error) {
      button.disabled = false;
      button.textContent = 'Continue to secure payment';
      const errorNode = document.createElement('p');
      errorNode.id = 'checkout-error';
      errorNode.className = 'form-error';
      errorNode.setAttribute('role', 'alert');
      errorNode.textContent = error.message;
      form?.appendChild(errorNode);
    }
  });
});

function showCheckoutUnavailable(message) {
  const params = new URLSearchParams(window.location.search);
  const destination = params.get('type') === 'product' ? 'products.html' : 'subscriptions.html';
  const summary = document.getElementById('order-summary');
  const form = document.querySelector('.payment-form');

  if (summary) {
    summary.innerHTML = `
      <h2>Order Summary</h2>
      <p>${escapeHtml(message)}</p>
      <a class="btn btn--outline" href="${destination}">Back to marketplace</a>
    `;
  }
  if (form) {
    form.innerHTML = `
      <h2>Checkout unavailable</h2>
      <p>Please choose an active offer from the marketplace to continue.</p>
      <a class="btn btn--primary btn--full" href="${destination}">Browse marketplace</a>
    `;
  }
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
