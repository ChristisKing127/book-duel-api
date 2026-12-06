const { User } = require('../models');

function findBySchoolId(schoolId) {
  return User.findOne({ where: { school_id: schoolId } });
}

function findByEmailWithPassword(email) {
  return User.scope('withPassword').findOne({ where: { email } });
}

module.exports = { findBySchoolId, findByEmailWithPassword };
