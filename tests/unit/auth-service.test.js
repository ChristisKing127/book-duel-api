// UNIT tests for the auth service with mocked dependencies (jest.mock).
jest.mock('../../src/repositories/user.repository');
jest.mock('../../src/security/password');
jest.mock('../../src/security/token');

const authService = require('../../src/services/auth.service');
const userRepository = require('../../src/repositories/user.repository');
const password = require('../../src/security/password');
const token = require('../../src/security/token');

beforeEach(() => {
  jest.clearAllMocks();
});

test('register hashes the password and creates a PLAYER account', async () => {
  userRepository.create.mockResolvedValue({
    user_id: 1,
    school_id: '2099-0001',
    full_name: 'New User',
    email: 'new@test.test',
    role: 'player',
  });
  password.hash.mockResolvedValue('$2b$10$hashedpassword');

  const user = await authService.register({
    school_id: '2099-0001',
    full_name: 'New User',
    email: 'new@test.test',
    password: 'Strong-Pass-2026',
  });

  expect(password.hash).toHaveBeenCalledWith('Strong-Pass-2026');
  expect(userRepository.create).toHaveBeenCalledWith({
    school_id: '2099-0001',
    full_name: 'New User',
    email: 'new@test.test',
    username: '2099-0001',
    password_hash: '$2b$10$hashedpassword',
    role: 'player',
  });
  expect(user.role).toBe('player');
});

test('login issues a token when password matches', async () => {
  const user = {
    user_id: 1,
    school_id: '2098-0001',
    role: 'host',
    password_hash: '$2b$10$hash',
  };
  userRepository.findForLogin.mockResolvedValue(user);
  password.matches.mockResolvedValue(true);
  token.issue.mockReturnValue('fake.jwt.token');

  const result = await authService.login('2098-0001', 'Aklat-Demo-2026');

  expect(password.matches).toHaveBeenCalledWith('Aklat-Demo-2026', '$2b$10$hash');
  expect(token.issue).toHaveBeenCalledWith({ user_id: 1, role: 'HOST' });
  expect(result.token).toBe('fake.jwt.token');
});

test('login returns the same failure for unknown account and wrong password', async () => {
  userRepository.findForLogin.mockResolvedValue(null);
  password.matches.mockResolvedValue(false);

  await expect(authService.login('2099-9999', 'wrong')).rejects.toThrow(
    'The school ID or password is incorrect.'
  );

  // Unknown account still runs a dummy hash comparison (no timing leak).
  expect(password.matches).toHaveBeenCalledWith('wrong', null);
});

test('register ignores the role from the body and always creates PLAYER', async () => {
  userRepository.create.mockResolvedValue({ role: 'player' });
  password.hash.mockResolvedValue('$2b$10$hash');

  await authService.register({
    school_id: '2099-0002',
    full_name: 'User',
    email: 'u@test.test',
    password: 'Strong-Pass-2026',
    role: 'ADMIN',
  });

  expect(userRepository.create).toHaveBeenCalledWith(
    expect.objectContaining({ role: 'player' })
  );
});
