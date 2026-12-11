const { Session, Round } = require('../models');

function findById(id) {
  return Session.findByPk(id);
}

function findByJoinCode(joinCode) {
  return Session.findOne({ where: { join_code: joinCode } });
}

function create(data) {
  return Session.create(data);
}

function update(session, changes) {
  return session.update(changes);
}

function findOpenRound(sessionId) {
  return Round.findOne({ where: { session_id: sessionId, status: 'open' } });
}

function findRounds(sessionId) {
  return Round.findAll({ where: { session_id: sessionId }, order: [['round_no', 'ASC']] });
}

function findPlayers(sessionId) {
  return require('./session-player.repository').findBySession(sessionId);
}

module.exports = { findById, findByJoinCode, create, update, findOpenRound, findRounds, findPlayers };
