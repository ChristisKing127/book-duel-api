const userRepository = require('../repositories/user.repository');
const { conflict, notFound } = require('../errors/app-error');

function list() {
  return userRepository.findAll();
}

async function changeRole(userId, role, actor) {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw notFound('USER_NOT_FOUND', `No user has the id ${userId}.`);
  }
  if (Number(user.user_id) === Number(actor.user_id)) {
    throw conflict('CANNOT_CHANGE_OWN_ROLE', 'You cannot change your own role.');
  }
  return userRepository.update(user, { role: role.toLowerCase() });
}

module.exports = { list, changeRole };
