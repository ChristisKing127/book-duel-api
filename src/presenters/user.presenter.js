function toJson(user) {
  const account = typeof user.get === 'function' ? user.get({ plain: true }) : user;
  return {
    user_id: account.user_id,
    school_id: account.school_id,
    full_name: account.full_name,
    email: account.email,
    role: String(account.role).toUpperCase(),
  };
}

module.exports = { toJson };
