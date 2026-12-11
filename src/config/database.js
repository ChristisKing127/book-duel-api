// Database settings for BOTH the running API and sequelize-cli.
// Values come from .env - nothing secret is written in this file.
const env = require('./env');

const baseSettings = {
  logging: false,
  // Track seeders in a table, the same way migrations are tracked,
  // so running "db:seed:all" twice does not insert the data twice.
  seederStorage: 'sequelize',
  pool: { max: 10, min: 0, idle: 10000 },
};

const settings = () => {
  // Render provides DATABASE_URL; use it when present (production).
  if (env.databaseUrl) {
    return { ...baseSettings, url: env.databaseUrl, dialect: 'postgres' };
  }
  return {
    ...baseSettings,
    username: env.db.user,
    password: env.db.password,
    database: env.db.name,
    host: env.db.host,
    port: env.db.port,
    dialect: 'postgres',
  };
};

module.exports = {
  development: settings(),
  test: settings(),
  production: settings(),
};
