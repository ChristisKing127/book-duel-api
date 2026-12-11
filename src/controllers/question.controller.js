const { matchedData } = require('express-validator');
const questionService = require('../services/question.service');

async function create(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const question = await questionService.create(Number(req.params.setId), req.user.user_id, data);
  res.status(201).json({ question });
}

async function getOne(req, res) {
  const question = await questionService.findById(Number(req.params.id));
  res.status(200).json({ question });
}

async function update(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const question = await questionService.findById(Number(req.params.id));
  const updated = await questionService.update(question, req.user.user_id, data);
  res.status(200).json({ question: updated });
}

async function remove(req, res) {
  const question = await questionService.findById(Number(req.params.id));
  await questionService.remove(question, req.user.user_id);
  res.status(204).end();
}

module.exports = { create, getOne, update, remove };
