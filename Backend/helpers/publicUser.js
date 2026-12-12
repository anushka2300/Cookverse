const { isAdmin } = require("../middleware/requireAdmin");

/** The user fields safe to send to the browser. Never includes the password hash or Google id. */
function toPublicUser(user) {
  if (!user) return null;
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    photo: user.photo,
    isAdmin: isAdmin(user),
  };
}

module.exports = { toPublicUser };
