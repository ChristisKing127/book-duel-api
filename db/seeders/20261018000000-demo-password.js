'use strict';

const bcrypt = require('bcryptjs');

const DEMO_PASSWORD = 'Aklat-Demo-2026';
const DEMO_ADMIN = {
  school_id: '2098-0002',
  full_name: 'Demo Administrator',
  username: 'demo_admin',
  email: 'admin.demo@bookduel.test',
  role: 'admin',
};
const PLACEHOLDER_HASH = '$2b$10$' + 'x'.repeat(53);

module.exports = {
  async up(queryInterface) {
    const [admins] = await queryInterface.sequelize.query(
      'SELECT user_id FROM "users" WHERE school_id = :schoolId',
      { replacements: { schoolId: DEMO_ADMIN.school_id } }
    );

    if (admins.length === 0) {
      await queryInterface.bulkInsert('users', [{
        ...DEMO_ADMIN,
        password_hash: null,
      }]);
    }

    await queryInterface.bulkUpdate(
      'users',
      { password_hash: null },
      { password_hash: PLACEHOLDER_HASH }
    );

    const hash = await bcrypt.hash(DEMO_PASSWORD, 10);
    await queryInterface.bulkUpdate(
      'users',
      { password_hash: hash },
      { password_hash: null }
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete(
      'users',
      { school_id: DEMO_ADMIN.school_id }
    );
  },
};
