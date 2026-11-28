/**
 * admin.js — Admin panel logic
 * All admin pages share this script.
 */

document.addEventListener('DOMContentLoaded', async () => {
  requireAuth();
  if (!isAdmin()) {
    alert('Accès refusé');
    window.location.href = '../../index.html';
    return;
  }

  // Dashboard stats
  if (document.getElementById('admin-stats')) await loadAdminStats();

  // Products management
  if (document.getElementById('products-tbody')) await loadAdminProducts();

  // Subscriptions management
  if (document.getElementById('subscriptions-tbody')) await loadAdminSubscriptions();

  // Users management
  if (document.getElementById('users-tbody')) await loadAdminUsers();

  // Commissions management
  if (document.getElementById('commissions-tbody')) await loadAdminCommissions();
});

async function loadAdminStats() {
  try {
    const data = await adminAPI.getStats();
    const stats = data.data || data;
    document.getElementById('stat-users').textContent = stats.totalUsers ?? 0;
    document.getElementById('stat-orders').textContent = stats.totalOrders ?? 0;
    document.getElementById('stat-revenue').textContent = `$${Number(stats.totalRevenue || 0).toFixed(2)}`;
    document.getElementById('stat-commissions').textContent = `$${Number(stats.totalCommissionsPaid || 0).toFixed(2)}`;
  } catch (error) { console.error(error); }
}

async function loadAdminProducts() {
  try {
    const data = await productsAPI.getAll();
    const products = data.products || data || [];
    document.getElementById('products-tbody').innerHTML = products.length ? products.map(item => `
      <tr><td>${item.name}</td><td>$${Number(item.price || 0).toFixed(2)}</td><td>${item.commissionRate || 0}%</td><td><span class="badge badge--paid">Active</span></td><td><button class="btn btn--sm btn--outline" data-delete-product="${item._id}">Delete</button></td></tr>`).join('') : '<tr><td colspan="5">No products found.</td></tr>';
  } catch (error) { console.error(error); }
}

async function loadAdminSubscriptions() {
  try {
    const data = await subscriptionsAPI.getAll();
    const subscriptions = data.subscriptions || data || [];
    document.getElementById('subscriptions-tbody').innerHTML = subscriptions.length ? subscriptions.map(item => `
      <tr><td>${item.name}</td><td>${item.provider}</td><td>$${Number(item.price || 0).toFixed(2)}</td><td><span class="badge badge--paid">Active</span></td><td><button class="btn btn--sm btn--outline" data-delete-subscription="${item._id}">Delete</button></td></tr>`).join('') : '<tr><td colspan="5">No subscriptions found.</td></tr>';
  } catch (error) { console.error(error); }
}

async function loadAdminUsers() {
  try {
    const data = await adminAPI.getAllUsers();
    const users = data.users || data || [];
    document.getElementById('users-tbody').innerHTML = users.length ? users.map(item => `
      <tr><td>${item.name}</td><td>${item.email}</td><td>${item.role}</td><td>${item.affiliateCode || '-'}</td><td><span class="badge badge--paid">${item.isActive ? 'Active' : 'Inactive'}</span></td></tr>`).join('') : '<tr><td colspan="5">No users found.</td></tr>';
  } catch (error) { console.error(error); }
}

async function loadAdminCommissions() {
  try {
    const data = await adminAPI.getAllOrders(); // extend to commissions if needed
    const orders = data.orders || data || [];
    document.getElementById('commissions-tbody').innerHTML = orders.length ? orders.map(order => `
      <tr><td>${order.user?.name || 'Customer'}</td><td>#${String(order._id).slice(-6).toUpperCase()}</td><td>$${Number(order.total || 0).toFixed(2)}</td><td><span class="badge badge--${order.status === 'paid' ? 'paid' : 'pending'}">${order.status}</span></td><td>-</td></tr>`).join('') : '<tr><td colspan="5">No commission records found.</td></tr>';
  } catch (error) { console.error(error); }
}
