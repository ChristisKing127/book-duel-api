const { Answer } = require('../models');

function findByRoundAndPlayer(roundId, playerId) {
  return Answer.findOne({ where: { round_id: roundId, session_player_id: playerId } });
}

function create(data) {
  return Answer.create(data);
}

function findByRound(roundId) {
  return Answer.findAll({ where: { round_id: roundId } });
}

module.exports = { findByRoundAndPlayer, create, findByRound };
