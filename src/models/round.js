// Model = the JavaScript view of ONE table. Column rules live in the migration;
// the model only tells Sequelize how to read and write the table.
module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'Round',
    {
      round_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      session_id: { type: DataTypes.INTEGER, allowNull: false },
      question_id: { type: DataTypes.INTEGER, allowNull: false },
      round_no: { type: DataTypes.SMALLINT, allowNull: false },
      status: { type: DataTypes.STRING(6), allowNull: false, defaultValue: 'open' },
      is_voided: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      started_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      deadline_at: { type: DataTypes.DATE, allowNull: false },
      closed_at: { type: DataTypes.DATE, allowNull: true },
    },
    {
      tableName: 'rounds',
      timestamps: false,
    }
  );
