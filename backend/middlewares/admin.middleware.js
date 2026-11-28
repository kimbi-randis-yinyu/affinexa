/**
 * Restrict access to admin users only
 * Must be used AFTER the protect middleware
 * Usage: router.get('/admin', protect, adminOnly, controller)
 */
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied: Admins only' });
  }
};

module.exports = { adminOnly };
