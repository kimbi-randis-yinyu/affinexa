/**
 * Calculate commission amount from an order total and a rate
 * @param {number} orderTotal - Total price of the order
 * @param {number} commissionRate - Percentage rate (e.g. 10 for 10%)
 * @returns {number} Commission amount
 */
const calculateCommission = (orderTotal, commissionRate) => {
  if (!orderTotal || !commissionRate) return 0;
  return parseFloat(((orderTotal * commissionRate) / 100).toFixed(2));
};

module.exports = calculateCommission;
