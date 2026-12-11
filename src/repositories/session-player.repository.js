const { SessionPlayer } = require('../models');

function findBySession(sessionId) {
  return SessionPlayer.findAll({ where: { session_id: sessionId } });
}

function findById(id) {
  return SessionPlayer.findByPk(id);
}

function findBySessionAndUser(sessionId, userId) {
  return SessionPlayer.findOne({ where: { session_id: sessionId, user_id: userId } });
}

function create(data) {
  return SessionPlayer.create(data);
}

function update(player, changes) {
  return player.update(changes);
}

module.exports = { findBySession, findById, findBySessionAndUser, create, update };
