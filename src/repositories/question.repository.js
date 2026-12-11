const { Question } = require('../models');

function findById(id) {
  return Question.findByPk(id);
}

function findAllBySet(questionSetId) {
  return Question.findAll({ where: { question_set_id: questionSetId }, order: [['position', 'ASC']] });
}

function create(data) {
  return Question.create(data);
}

function update(question, changes) {
  return question.update(changes);
}

function remove(question) {
  return question.destroy();
}

module.exports = { findById, findAllBySet, create, update, remove };
