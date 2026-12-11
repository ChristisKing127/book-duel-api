const choiceService = require('../services/choice.service');

async function createChoices(req, res) {
  const choices = Array.isArray(req.body.choices) ? req.body.choices : [req.body];
  const created = await choiceService.createChoices(Number(req.params.questionId), req.user.user_id, choices);
  res.status(201).json({ choices: created });
}

module.exports = { createChoices };
