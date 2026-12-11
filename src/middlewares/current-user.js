const userRepository = require('../repositories/user.repository');
const token = require('../security/token');
const { unauthorized } = require('../errors/app-error');

async function currentUser(req, res, next) {
  const authorization = req.get('Authorization');
  if (!authorization) {
    req.user = null;
    return next();
  }

  const match = authorization.match(/^Bearer\s+([^\s]+)$/i);
  if (!match) {
    throw unauthorized('The bearer token is invalid.', 'INVALID_TOKEN');
  }

  let claims;
  try {
    claims = token.verify(match[1]);
  } catch {
    throw unauthorized('The bearer token is invalid or expired.', 'INVALID_TOKEN');
  }

  if (typeof claims.sub !== 'string' || !/^[1-9]\d*$/.test(claims.sub)) {
    throw unauthorized('The bearer token is invalid.', 'INVALID_TOKEN');
  }

  const user = await userRepository.findById(Number(claims.sub));
  if (!user) {
    throw unauthorized('The bearer token is invalid.', 'INVALID_TOKEN');
  }

  req.user = {
    user_id: user.user_id,
    school_id: user.school_id,
    full_name: user.full_name,
    email: user.email,
    role: String(user.role).toUpperCase(),
  };
  next();
}

module.exports = currentUser;
