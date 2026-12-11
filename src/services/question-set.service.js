const questionSetRepository = require('../repositories/question-set.repository');
const { toOffset, envelope } = require('../utils/paginate');
const { notFound, forbidden } = require('../errors/app-error');

async function list({ page, limit, sort, order }) {
  const pagination = toOffset({ page, limit });
  const rows = await questionSetRepository.findAll({
    limit: pagination.limit,
    offset: pagination.offset,
    sort,
    order,
  });
  const total = await questionSetRepository.count();
  return envelope(rows, total, { page, limit });
}

async function create(hostId, data) {
  return questionSetRepository.create({ ...data, host_id: hostId });
}

async function findById(id) {
  const questionSet = await questionSetRepository.findById(id);
  if (!questionSet) throw notFound('QUESTION_SET_NOT_FOUND', 'That question set does not exist.');
  return questionSet;
}

async function update(questionSet, userId, changes) {
  if (Number(questionSet.host_id) !== Number(userId)) {
    throw forbidden('This question set belongs to another host.');
  }
  return questionSetRepository.update(questionSet, changes);
}

async function remove(questionSet, userId) {
  if (Number(questionSet.host_id) !== Number(userId)) {
    throw forbidden('This question set belongs to another host.');
  }
  return questionSetRepository.remove(questionSet);
}

async function setCover(questionSet, coverUrl) {
  return questionSetRepository.update(questionSet, { cover_url: coverUrl });
}

module.exports = { list, create, findById, update, remove, setCover };
