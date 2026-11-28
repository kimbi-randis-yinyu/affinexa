const { v4: uuidv4 } = require('uuid');

/**
 * Generates a unique affiliate code for a new user
 * Example output: AFF-A1B2C3D4
 * @returns {string} Unique affiliate code
 */
const generateAffiliateCode = () => {
  const shortId = uuidv4().replace(/-/g, '').substring(0, 8).toUpperCase();
  return `AFF-${shortId}`;
};

module.exports = generateAffiliateCode;
