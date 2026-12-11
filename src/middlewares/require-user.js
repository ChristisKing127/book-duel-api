// Guards a route.
//   requireUser()                 any known account
//   requireUser('HOST', 'ADMIN')  only these roles
const { unauthorized, forbidden } = require('../errors/app-error');

function requireUser(...roles) {
  const allowedRoles = roles.map((role) => role.toUpperCase());

  return function guard(req, res, next) {
    if (!req.user) throw unauthorized();
    if (allowedRoles.length > 0 && !allowedRoles.includes(String(req.user.role).toUpperCase())) {
      throw forbidden(`Only these roles may do this: ${allowedRoles.join(', ')}.`);
    }
    next();
  };
}

module.exports = requireUser;
