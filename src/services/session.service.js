const crypto = require('crypto');
const sessionRepository = require('../repositories/session.repository');
const sessionPlayerRepository = require('../repositories/session-player.repository');
const roundRepository = require('../repositories/round.repository');
const answerRepository = require('../repositories/answer.repository');
const questionRepository = require('../repositories/question.repository');
const choiceRepository = require('../repositories/choice.repository');
const { Round, Question, Choice } = require('../models');
const { notFound, forbidden, badRequest } = require('../errors/app-error');

const POINTS_CORRECT = 100;

function generateJoinCode() {
  return String(crypto.randomInt(100000, 999999));
}

async function createSession(hostId, questionSetId) {
  let joinCode;
  let exists;
  do {
    joinCode = generateJoinCode();
    exists = await sessionRepository.findByJoinCode(joinCode);
  } while (exists);
  return { session: await sessionRepository.create({ host_id: hostId, question_set_id: questionSetId, join_code: joinCode, status: 'waiting' }) };
}

async function findSession(id) {
  const session = await sessionRepository.findById(id);
  if (!session) throw notFound('SESSION_NOT_FOUND', 'That game session does not exist.');
  return session;
}

async function joinSessionByCode(joinCode, userId, nickname) {
  const session = await sessionRepository.findByJoinCode(joinCode);
  if (!session) throw notFound('SESSION_NOT_FOUND', 'That join code does not match any game.');
  return joinSession(session.session_id, userId, nickname);
}

async function joinSession(sessionId, userId, nickname) {
  const session = await findSession(sessionId);
  if (session.status === 'ended') throw badRequest('SESSION_ENDED', 'This game has already ended.');
  const existing = await sessionPlayerRepository.findBySessionAndUser(sessionId, userId);
  if (existing) return existing; // a rejoin never creates a second seat
  return sessionPlayerRepository.create({ session_id: sessionId, user_id: userId, nickname });
}

async function startSession(sessionId, userId) {
  const session = await findSession(sessionId);
  if (Number(session.host_id) !== Number(userId)) {
    throw forbidden('Only the host can start the game.');
  }
  if (session.status !== 'waiting') throw badRequest('SESSION_NOT_WAITING', 'The game is not waiting to start.');
  const questions = await questionRepository.findAllBySet(session.question_set_id);
  if (!questions || questions.length === 0) throw badRequest('EMPTY_QUESTION_SET', 'Add at least one question before starting.');
  const startedAt = new Date();
  const rounds = [];
  let deadline = new Date(startedAt.getTime() + 5 * 60 * 1000);
  for (const [index, question] of questions.entries()) {
    const isOpen = index === 0;
    rounds.push(await roundRepository.create({
      session_id: sessionId,
      question_id: question.question_id,
      round_no: index + 1,
      status: isOpen ? 'open' : 'closed',
      started_at: startedAt,
      deadline_at: deadline,
      closed_at: isOpen ? null : startedAt,
    }));
    deadline = new Date(deadline.getTime() + 5 * 60 * 1000);
  }
  const updated = await sessionRepository.update(session, { status: 'playing', started_at: startedAt });
  return { session: updated, rounds };
}

async function getCurrentRound(sessionId) {
  const round = await sessionRepository.findOpenRound(sessionId);
  if (!round) return null;
  const full = await RoundWithChoices(round.round_id);
  return full;
}

async function RoundWithChoices(roundId) {
  const round = await Round.findOne({
    where: { round_id: roundId },
    include: [{ model: Question, as: 'question', include: [{ model: Choice, as: 'choices' }] }],
  });
  return round;
}

async function answerRound(roundId, userId, choiceId) {
  const round = await roundRepository.findById(roundId);
  if (!round) throw notFound('ROUND_NOT_FOUND', 'That round does not exist.');
  if (round.status !== 'open') throw badRequest('ROUND_CLOSED', 'This round is no longer open.');
  const session = await sessionRepository.findById(round.session_id);
  const player = await sessionPlayerRepository.findBySessionAndUser(round.session_id, userId);
  if (!player) throw notFound('PLAYER_NOT_FOUND', 'You are not in this game.');
  const existing = await answerRepository.findByRoundAndPlayer(round.round_id, player.session_player_id);
  if (existing) throw badRequest('ANSWER_EXISTS', 'You already answered this round.');
  const choice = choiceId ? await choiceRepository.findById(choiceId) : null;
  const isCorrect = Boolean(choice && choice.is_correct && choice.question_id === round.question_id);
  const scoreEarned = isCorrect ? POINTS_CORRECT : 0;
  const damageTaken = isCorrect ? 0 : 1;
  const newHp = Math.max(0, Number(player.hp) - damageTaken);
  const newScore = Number(player.score) + scoreEarned;
  await sessionPlayerRepository.update(player, {
    score: newScore,
    hp: newHp,
    is_eliminated: newHp === 0,
  });
  const answeredAt = new Date();
  return answerRepository.create({
    round_id: round.round_id,
    session_player_id: player.session_player_id,
    choice_id: choice ? choice.choice_id : null,
    is_correct: isCorrect,
    damage_taken: damageTaken,
    score_earned: scoreEarned,
    answered_at: answeredAt,
  });
}

async function nextRound(sessionId, userId) {
  const session = await findSession(sessionId);
  if (Number(session.host_id) !== Number(userId)) throw forbidden('Only the host can advance the round.');
  const current = await sessionRepository.findOpenRound(sessionId);
  if (!current) throw badRequest('NO_OPEN_ROUND', 'There is no open round to close.');
  await roundRepository.update(current, { status: 'closed', closed_at: new Date() });
  const rounds = await sessionRepository.findRounds(sessionId);
  const next = rounds.find((r) => r.round_no === current.round_no + 1);
  if (!next) return null; // no more rounds
  await roundRepository.update(next, { status: 'open', started_at: new Date(), closed_at: null });
  return next;
}

async function endSession(sessionId, userId) {
  const session = await findSession(sessionId);
  if (Number(session.host_id) !== Number(userId)) throw forbidden('Only the host can end the game.');
  if (session.status === 'ended') throw badRequest('SESSION_ENDED', 'This game has already ended.');
  return sessionRepository.update(session, { status: 'ended', end_reason: 'host_ended', ended_at: new Date() });
}

module.exports = {
  createSession,
  findSession,
  joinSessionByCode,
  joinSession,
  startSession,
  getCurrentRound,
  answerRound,
  nextRound,
  endSession,
};
