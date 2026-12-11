const questionRepository = require('../repositories/question.repository');
const questionSetRepository = require('../repositories/question-set.repository');
const { notFound, forbidden } = require('../errors/app-error');

async function findById(id) {
  const question = await questionRepository.findById(id);
  if (!question) throw notFound('QUESTION_NOT_FOUND', 'That question does not exist.');
  return question;
}

async function create(questionSetId, userId, data) {
  const questionSet = await questionSetRepository.findById(questionSetId);
  if (!questionSet) throw notFound('QUESTION_SET_NOT_FOUND', 'That question set does not exist.');
  if (Number(questionSet.host_id) !== Number(userId)) {
    throw forbidden('This question set belongs to another host.');
  }
  return questionRepository.create({ ...data, question_set_id: questionSetId });
}

async function update(question, userId, changes) {
  const questionSet = await questionSetRepository.findById(question.question_set_id);
  if (Number(questionSet.host_id) !== Number(userId)) {
    throw forbidden('This question belongs to another host.');
  }
  return questionRepository.update(question, changes);
}

async function remove(question, userId) {
  const questionSet = await questionSetRepository.findById(question.question_set_id);
  if (Number(questionSet.host_id) !== Number(userId)) {
    throw forbidden('This question belongs to another host.');
  }
  return questionRepository.remove(question);
}

module.exports = { findById, create, update, remove };
