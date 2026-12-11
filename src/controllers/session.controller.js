const { matchedData } = require('express-validator');
const sessionService = require('../services/session.service');

async function create(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const result = await sessionService.createSession(req.user.user_id, data.question_set_id);
  res.status(201).json({ session: result.session, join_code: result.session.join_code });
}

async function join(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const player = await sessionService.joinSessionByCode(data.join_code, req.user.user_id, data.nickname);
  res.status(201).json({ player });
}

async function start(req, res) {
  const result = await sessionService.startSession(Number(req.params.id), req.user.user_id);
  res.status(200).json({ session: result.session, rounds: result.rounds });
}

async function currentRound(req, res) {
  const round = await sessionService.getCurrentRound(Number(req.params.id));
  res.status(200).json({ round });
}

async function answer(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const result = await sessionService.answerRound(Number(req.params.roundId), req.user.user_id, data.choice_id);
  res.status(200).json({ answer: result });
}

async function nextRound(req, res) {
  const round = await sessionService.nextRound(Number(req.params.id), req.user.user_id);
  res.status(200).json({ round });
}

async function end(req, res) {
  const session = await sessionService.endSession(Number(req.params.id), req.user.user_id);
  res.status(200).json({ session });
}

module.exports = { create, join, start, currentRound, answer, nextRound, end };
