// Role-Based Access Control (RBAC) Middleware for MiniPLM
// Roles: Admin, Engineer, Manager, Viewer

function requireRole(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized: User authentication required' });
    }

    const userRole = req.user.role_name;

    // Admin has access to everything
    if (userRole === 'Admin') {
      return next();
    }

    if (allowedRoles.includes(userRole)) {
      return next();
    }

    return res.status(403).json({ 
      error: `Forbidden: User role '${userRole}' does not have permission to perform this action.` 
    });
  };
}

// Shortcut middlewares
const requireAdmin = requireRole(['Admin']);
const requireEngineerOrAdmin = requireRole(['Engineer', 'Admin']);
const requireManagerOrAdmin = requireRole(['Manager', 'Admin']);
const requireWriteAccess = requireRole(['Admin', 'Engineer', 'Manager']);

module.exports = {
  requireRole,
  requireAdmin,
  requireEngineerOrAdmin,
  requireManagerOrAdmin,
  requireWriteAccess
};
