const User = require('../models/User');

async function requireAuth(req, res, next) {
  const userId = req.headers['x-user-id'];
  
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized - missing x-user-id header' });
  }

  const user = await User.findById(parseInt(userId));
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized - user not found' });
  }

  req.user = user;
  next();
}

async function requireAdmin(req, res, next) {
  await requireAuth(req, res, () => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: Admin access required' });
    }
    next();
  });
}

module.exports = { requireAuth, requireAdmin };