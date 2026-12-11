const { body } = require('express-validator');

const questionSetRules = [
  body('title')
    .exists().withMessage('title is required.')
    .bail()
    .isString().withMessage('title must be text.')
    .bail()
    .trim()
    .isLength({ min: 3, max: 80 }).withMessage('title must be 3 to 80 characters long.'),
  body('description')
    .optional()
    .isString().withMessage('description must be text.')
    .bail()
    .trim()
    .isLength({ max: 255 }).withMessage('description must be at most 255 characters long.'),
  body('subject')
    .optional()
    .isString().withMessage('subject must be text.')
    .bail()
    .trim()
    .isLength({ max: 60 }).withMessage('subject must be at most 60 characters long.'),
  body('grade_level')
    .optional()
    .isString().withMessage('grade_level must be text.')
    .bail()
    .trim()
    .isLength({ max: 30 }).withMessage('grade_level must be at most 30 characters long.'),
];

module.exports = { questionSetRules };
