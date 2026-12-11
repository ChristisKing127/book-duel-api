const { matchedData } = require('express-validator');
const questionSetService = require('../services/question-set.service');

async function list(req, res) {
  const result = await questionSetService.list({
    page: req.query.page,
    limit: req.query.limit,
    sort: req.query.sort,
    order: req.query.order,
  });
  res.status(200).json(result);
}

async function create(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetService.create(req.user.user_id, data);
  res.status(201).json({ question_set: questionSet });
}

async function getOne(req, res) {
  const questionSet = await questionSetService.findById(Number(req.params.id));
  res.status(200).json({ question_set: questionSet });
}

async function update(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const questionSet = await questionSetService.findById(Number(req.params.id));
  const updated = await questionSetService.update(questionSet, req.user.user_id, data);
  res.status(200).json({ question_set: updated });
}

async function remove(req, res) {
  const questionSet = await questionSetService.findById(Number(req.params.id));
  await questionSetService.remove(questionSet, req.user.user_id);
  res.status(204).end();
}

async function uploadCover(req, res) {
  const questionSet = await questionSetService.findById(Number(req.params.id));
  const coverUrl = `/uploads/covers/${req.file.filename}`;
  await questionSetService.setCover(questionSet, coverUrl);
  res.status(200).json({ question_set: questionSet, cover_url: coverUrl });
}

module.exports = { list, create, getOne, update, remove, uploadCover };
