// ONE Sequelize instance (one connection pool) for the whole API.
// Every other file imports it from here - nobody opens a second one.
const { Sequelize, DataTypes } = require('sequelize');
const env = require('../config/env');
const dbConfig = require('../config/database')[env.nodeEnv];

const sequelize = dbConfig.url
  ? new Sequelize(dbConfig.url, dbConfig)
  : new Sequelize(dbConfig.database, dbConfig.username, dbConfig.password, dbConfig);

// Load every model exactly once.
const User = require('./user')(sequelize, DataTypes);
const QuestionSet = require('./question-set')(sequelize, DataTypes);
const Question = require('./question')(sequelize, DataTypes);
const Choice = require('./choice')(sequelize, DataTypes);
const Session = require('./session')(sequelize, DataTypes);
const SessionPlayer = require('./session-player')(sequelize, DataTypes);
const Round = require('./round')(sequelize, DataTypes);
const Answer = require('./answer')(sequelize, DataTypes);

// Associations (one seat per account per game is enforced by the DB).
User.hasMany(QuestionSet, { foreignKey: 'host_id', as: 'questionSets' });
User.hasMany(Session, { foreignKey: 'host_id', as: 'hostedSessions' });
User.hasMany(SessionPlayer, { foreignKey: 'user_id', as: 'sessionPlayers' });

QuestionSet.belongsTo(User, { foreignKey: 'host_id', as: 'host' });
QuestionSet.hasMany(Question, { foreignKey: 'question_set_id', as: 'questions' });
QuestionSet.hasMany(Session, { foreignKey: 'question_set_id', as: 'sessions' });

Question.belongsTo(QuestionSet, { foreignKey: 'question_set_id', as: 'questionSet' });
Question.hasMany(Choice, { foreignKey: 'question_id', as: 'choices' });
Question.hasMany(Round, { foreignKey: 'question_id', as: 'rounds' });

Choice.belongsTo(Question, { foreignKey: 'question_id', as: 'question' });
Choice.hasMany(Answer, { foreignKey: 'choice_id', as: 'answers' });

Session.belongsTo(User, { foreignKey: 'host_id', as: 'host' });
Session.belongsTo(QuestionSet, { foreignKey: 'question_set_id', as: 'questionSet' });
Session.hasMany(SessionPlayer, { foreignKey: 'session_id', as: 'players' });
Session.hasMany(Round, { foreignKey: 'session_id', as: 'rounds' });

SessionPlayer.belongsTo(Session, { foreignKey: 'session_id', as: 'session' });
SessionPlayer.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
SessionPlayer.hasMany(Answer, { foreignKey: 'session_player_id', as: 'answers' });

Round.belongsTo(Session, { foreignKey: 'session_id', as: 'session' });
Round.belongsTo(Question, { foreignKey: 'question_id', as: 'question' });
Round.hasMany(Answer, { foreignKey: 'round_id', as: 'answers' });

Answer.belongsTo(Round, { foreignKey: 'round_id', as: 'round' });
Answer.belongsTo(SessionPlayer, { foreignKey: 'session_player_id', as: 'player' });
Answer.belongsTo(Choice, { foreignKey: 'choice_id', as: 'choice' });

module.exports = {
  sequelize,
  Sequelize,
  DataTypes,
  User,
  QuestionSet,
  Question,
  Choice,
  Session,
  SessionPlayer,
  Round,
  Answer,
};
