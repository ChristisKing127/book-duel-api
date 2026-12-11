const { Choice } = require('../models');

function findById(id) {
  return Choice.findByPk(id);
}

function create(data) {
  return Choice.create(data);
}

function update(choice, changes) {
  return choice.update(changes);
}

function remove(choice) {
  return choice.destroy();
}

module.exports = { findById, create, update, remove };
