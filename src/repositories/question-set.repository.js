const { QuestionSet } = require('../models');

function findAll({ limit, offset, sort, order } = {}) {
  return QuestionSet.findAll({
    order: sort ? [[sort, order || 'ASC']] : [['question_set_id', 'ASC']],
    limit,
    offset,
  });
}

function count() {
  return QuestionSet.count();
}

function findById(id) {
  return QuestionSet.findByPk(id);
}

function create(data) {
  return QuestionSet.create(data);
}

function update(questionSet, changes) {
  return questionSet.update(changes);
}

function remove(questionSet) {
  return questionSet.destroy();
}

module.exports = { findAll, count, findById, create, update, remove };
