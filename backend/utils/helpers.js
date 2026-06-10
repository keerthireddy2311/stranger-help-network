const { notFound, notAuthorized } = require('./AppError');

const findDocumentOrFail = async (Model, id, resourceName) => {
  const doc = await Model.findById(id);
  if (!doc) notFound(resourceName);
  return doc;
};

const checkOwnership = (resourceUserId, requestUserId) => {
  if (resourceUserId.toString() !== requestUserId.toString()) {
    notAuthorized();
  }
};

const updateUserStats = async (User, userId, statField, increment = 1) => {
  const user = await User.findById(userId);
  if (!user) notFound('User');
  user.stats[statField] += increment;
  user.calculateTrustLevel();
  await user.save();
  return user;
};

module.exports = { findDocumentOrFail, checkOwnership, updateUserStats };
