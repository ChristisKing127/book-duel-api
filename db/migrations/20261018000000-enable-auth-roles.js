'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn('users', 'password_hash', {
      type: Sequelize.STRING(60),
      allowNull: true,
    });

    await queryInterface.sequelize.query(
      'ALTER TABLE "users" DROP CONSTRAINT "ck_user_role"'
    );
    await queryInterface.sequelize.query(
      `ALTER TABLE "users" ADD CONSTRAINT "ck_user_role" CHECK (role IN ('host', 'player', 'admin'))`
    );
  },

  async down(queryInterface, Sequelize) {
    const [rows] = await queryInterface.sequelize.query(
      'SELECT COUNT(*)::int AS count FROM "users" WHERE password_hash IS NULL'
    );
    if (rows[0].count > 0) {
      throw new Error('Cannot roll back auth roles while users have a null password_hash.');
    }

    await queryInterface.sequelize.query(
      `UPDATE "users" SET role = 'player' WHERE role = 'admin'`
    );
    await queryInterface.sequelize.query(
      'ALTER TABLE "users" DROP CONSTRAINT "ck_user_role"'
    );
    await queryInterface.sequelize.query(
      `ALTER TABLE "users" ADD CONSTRAINT "ck_user_role" CHECK (role IN ('host', 'player'))`
    );
    await queryInterface.changeColumn('users', 'password_hash', {
      type: Sequelize.STRING(60),
      allowNull: false,
    });
  },
};
