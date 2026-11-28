/**
 * products.js — Product catalog and product detail page logic
 */

document.addEventListener('DOMContentLoaded', () => {
  // Check if we're on the detail page (URL has ?id=)
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');

  if (productId) {
    loadProductDetail(productId);
  } else {
    loadAllProducts();
    setupFilters();
  }
});

async function loadAllProducts() {
  const grid = document.getElementById('products-grid');
  const spinner = document.getElementById('loading-spinner');
  try {
    const data = await productsAPI.getAll();
    window.allProducts = data.products || data || [];
    renderProducts(window.allProducts);
  } catch (error) {
    window.allProducts = getFallbackProducts();
    renderProducts(window.allProducts);
  } finally {
    if (spinner) spinner.hidden = true;
  }
}

async function loadProductDetail(id) {
  const container = document.getElementById('product-detail-container');
  try {
    const data = await productsAPI.getById(id);
    renderProductDetail(container, data.product || data);
  } catch (error) {
    renderProductDetail(container, getFallbackProducts().find(item => item._id === id) || getFallbackProducts()[0]);
  }
}

function setupFilters() {
  const searchInput = document.getElementById('search-input');
  const categoryFilter = document.getElementById('category-filter');
  const apply = () => {
    const query = (searchInput?.value || '').toLowerCase();
    const category = categoryFilter?.value || '';
    renderProducts((window.allProducts || []).filter(item =>
      (!category || item.category === category) &&
      (!query || `${item.name} ${item.description || ''}`.toLowerCase().includes(query))
    ));
  };
  searchInput?.addEventListener('input', apply);
  categoryFilter?.addEventListener('change', apply);
}

function renderProducts(products) {
  const grid = document.getElementById('products-grid');
  if (!grid) return;
  grid.innerHTML = products.length ? products.map(product => `
    <article class="card card--product">
      <div class="card__visual"><span>${product.name.charAt(0)}</span></div>
      <div class="card__body">
        <span class="card__category">${product.category || 'Product'}</span>
        <h3 class="card__title">${product.name}</h3>
        <p class="card__description">${product.description || 'Quality product selected for the AffiliPro marketplace.'}</p>
        <div class="card__bottom"><strong>$${Number(product.price || 0).toFixed(2)}</strong><span>${product.commissionRate || 10}% commission</span></div>
      </div>
      <a class="card__action" href="product-detail.html?id=${product._id || product.id || ''}">View product</a>
    </article>`).join('') : '<div class="empty-state">No products match your filters.</div>';
}

function renderProductDetail(container, product) {
  if (!container) return;
  container.innerHTML = `
    <div class="product-detail">
      <div class="product-detail__visual"><span>${product.name.charAt(0)}</span></div>
      <div class="product-detail__content">
        <span class="card__category">${product.category || 'Product'}</span>
        <h1>${product.name}</h1>
        <p>${product.description || 'Quality product selected for the AffiliPro marketplace.'}</p>
        <strong class="product-detail__price">$${Number(product.price || 0).toFixed(2)}</strong>
        <div class="product-detail__actions">
          <a class="btn btn--primary" href="checkout.html?type=product&id=${product._id || ''}&name=${encodeURIComponent(product.name)}&price=${product.price || 0}">Buy now</a>
          <span>${product.commissionRate || 10}% affiliate commission</span>
        </div>
      </div>
    </div>`;
}

function getFallbackProducts() {
  return [
    { _id: '1', name: 'Wireless Headphones', category: 'Audio', price: 79, commissionRate: 12, description: 'Premium sound with active noise cancellation.' },
    { _id: '2', name: 'Smart Fitness Watch', category: 'Fitness', price: 129, commissionRate: 15, description: 'Health tracking built for everyday movement.' },
    { _id: '3', name: 'Creator Desk Lamp', category: 'Lifestyle', price: 49, commissionRate: 10, description: 'Bright, adjustable studio lighting.' },
  ];
}
