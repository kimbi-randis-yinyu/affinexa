/**
 * dashboard.js — User dashboard logic
 * Loads stats, commissions, and orders for the logged-in user.
 */

document.addEventListener('DOMContentLoaded', async () => {
  requireAuth();

  // Determine which page we are on by checking elements
  if (document.getElementById('total-earnings-value')) {
    await loadDashboardStats();
    await loadRecentCommissions();
  }

  if (document.getElementById('orders-tbody')) {
    await loadMyOrders();
  }
});

async function loadDashboardStats() {
  try {
    const data = await commissionsAPI.getTotalEarnings();
    const summary = data.data || data;
    document.getElementById('total-earnings-value').textContent = `$${Number(summary.paid || 0).toFixed(2)}`;
    document.getElementById('pending-value').textContent = `$${Number(summary.pending || 0).toFixed(2)}`;
    document.getElementById('clicks-value').textContent = '0';
    document.getElementById('conversions-value').textContent = summary.count || '0';
  } catch (error) {
    document.getElementById('total-earnings-value').textContent = '$0.00';
    document.getElementById('pending-value').textContent = '$0.00';
  }
}

async function loadRecentCommissions() {
  try {
    const data = await commissionsAPI.getMyCommissions();
    const commissions = data.commissions || data || [];
    renderCommissions(document.getElementById('commissions-tbody'), commissions);
  } catch (error) {
    renderCommissions(document.getElementById('commissions-tbody'), []);
  }
}

async function loadMyOrders() {
  try {
    const data = await ordersAPI.getMyOrders();
    const orders = data.orders || data || [];
    const tbody = document.getElementById('orders-tbody');
    if (!tbody) return;
    tbody.innerHTML = orders.length ? orders.map(order => `
      <tr>
        <td>${order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Recently'}</td>
        <td>${(order.items || []).map(item => item.name).join(', ') || 'Subscription'}</td>
        <td>$${Number(order.total || 0).toFixed(2)}</td>
        <td><span class="badge badge--${order.status === 'paid' ? 'paid' : 'pending'}">${order.status}</span></td>
      </tr>`).join('') : '<tr><td colspan="4">No orders yet.</td></tr>';
  } catch (error) {
    document.getElementById('orders-tbody').innerHTML = '<tr><td colspan="4">No orders yet.</td></tr>';
  }
}

function renderCommissions(tbody, commissions) {
  if (!tbody) return;
  tbody.innerHTML = commissions.length ? commissions.map(item => `
    <tr>
      <td>${item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Recently'}</td>
      <td>#${String(item.order?._id || item.order || '').slice(-6).toUpperCase() || 'NEW'}</td>
      <td>$${Number(item.amount || 0).toFixed(2)}</td>
      <td><span class="badge badge--${item.status === 'paid' ? 'paid' : item.status === 'rejected' ? 'cancelled' : 'pending'}">${item.status}</span></td>
    </tr>`).join('') : '<tr><td colspan="4">No commissions yet.</td></tr>';
}
