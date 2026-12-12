function requireAuth(message = "Sign in to continue") {
  return (req, res, next) => {
    if (!req.isAuthenticated?.()) {
      return res.status(401).json({ message });
    }
    return next();
  };
}

module.exports = requireAuth;
