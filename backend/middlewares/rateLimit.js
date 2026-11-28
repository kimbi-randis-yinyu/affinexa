const rateLimit = require('express-rate-limit');

// Limit login/register to 10 requests per 15 minutes per IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: 'Too many requests from this IP, please try again after 15 minutes' },
});

// General API limiter — 100 requests per minute
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: { message: 'Rate limit exceeded, slow down' },
});

module.exports = { authLimiter, apiLimiter };
