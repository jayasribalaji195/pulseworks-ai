const Activity = require('../models/Activity');

exports.list = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { user: req.user.id };
    const activities = await Activity.find(filter).sort({ createdAt: -1 }).limit(20);
    res.status(200).json({ activities });
  } catch (err) {
    next(err);
  }
};
