// Model = the JavaScript view of ONE table. Column rules live in the migration;
// the model only tells Sequelize how to read and write the table.
module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'User',
    {
      user_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      school_id: { type: DataTypes.STRING(20), allowNull: false, unique: 'uq_user_school_id' },
      full_name: { type: DataTypes.STRING(100), allowNull: false },
      username: { type: DataTypes.STRING(40), allowNull: false, unique: 'uq_user_username' },
      email: { type: DataTypes.STRING(100), allowNull: false, unique: 'uq_user_email' },
      password_hash: { type: DataTypes.STRING(60), allowNull: true },
      role: { type: DataTypes.STRING(10), allowNull: false },
      created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    {
      tableName: 'users',
      timestamps: false,
      defaultScope: { attributes: { exclude: ['password_hash'] } },
      scopes: {
        withPassword: { attributes: { include: ['password_hash'] } },
      },
    }
  );
