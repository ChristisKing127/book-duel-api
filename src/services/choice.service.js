const choiceRepository = require('../repositories/choice.repository'); // to be created
const questionRepository = require('../repositories/question.repository');
const questionSetRepository = require('../repositories/question-set.repository');
const { notFound, forbidden, badRequest } = require('../errors/app-error');

async function createChoices(questionId, userId, choices) {
  const question = await questionRepository.findById(questionId);
  if (!question) throw notFound('QUESTION_NOT_FOUND', 'That question does not exist.');
  const questionSet = await questionSetRepository.findById(question.question_set_id);
  if (Number(questionSet.host_id) !== Number(userId)) {
    throw forbidden('This question belongs to another host.');
  }
  const correctCount = choices.filter((c) => c.is_correct).length;
  if (correctCount !== 1) {
    throw badRequest('ONE_CORRECT_CHOICE', 'Each question needs exactly one correct choice.');
  }
  return Promise.all(
    choices.map((c) => choiceRepository.create({ ...c, question_id: questionId }))
  );
}

module.exports = { createChoices };
