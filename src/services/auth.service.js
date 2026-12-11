const userRepository = require('../repositories/user.repository');
const password = require('../security/password');
const token = require('../security/token');
const env = require('../config/env');
const { unauthorized } = require('../errors/app-error');

async function register(data) {
  const passwordHash = await password.hash(data.password);
  return userRepository.create({
    school_id: data.school_id,
    full_name: data.full_name,
    email: data.email,
    username: data.school_id,
    password_hash: passwordHash,
    role: 'player',
  });
}

async function login(schoolId, plainPassword) {
  const user = await userRepository.findForLogin(schoolId);
  const matches = await password.matches(plainPassword, user && user.password_hash);

  if (!matches || !user) {
    throw unauthorized('The school ID or password is incorrect.', 'INVALID_CREDENTIALS');
  }

  const accessToken = token.issue({
    user_id: user.user_id,
    role: String(user.role).toUpperCase(),
  });

  return {
    user,
    token: accessToken,
    expires_in: env.jwt.expiresIn,
  };
}

module.exports = { register, login };
