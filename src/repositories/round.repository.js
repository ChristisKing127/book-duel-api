const { Round } = require('../models');

function findById(id) {
  return Round.findByPk(id);
}

function create(data) {
  return Round.create(data);
}

function update(round, changes) {
  return round.update(changes);
}

module.exports = { findById, create, update };
