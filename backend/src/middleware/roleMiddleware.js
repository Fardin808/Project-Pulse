// Allow the request only when the logged-in user has one of the given roles.
// Use after authMiddleware, which sets req.user from the JWT.
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: "Access denied" });
  }
  next();
};

export default authorize;
