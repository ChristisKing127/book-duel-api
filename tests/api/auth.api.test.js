// HTTP tests for auth endpoints with supertest against the TEST database.
const { app, request, bearer } = require('../setup/helpers');

const DEMO_SCHOOL_ID = '2098-0001'; // seeded host account
const DEMO_PASSWORD = 'Aklat-Demo-2026';

describe('POST /auth/register', () => {
  test('registers a new account as PLAYER even when body asks for ADMIN, returns 201 without password', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      school_id: '2099-3001',
      full_name: 'New User',
      email: 'new.user@test.test',
      password: 'Strong-Pass-2026',
      role: 'ADMIN',
    });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('PLAYER');
    expect(res.body.user.password).toBeUndefined();
    expect(res.body.user.password_hash).toBeUndefined();
  });

  test('registering a taken school ID answers 409', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      school_id: DEMO_SCHOOL_ID,
      full_name: 'Duplicate',
      email: 'dup@test.test',
      password: 'Strong-Pass-2026',
    });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBeDefined();
    expect(res.body.error.message).toBeDefined();
  });

  test('a weak password answers 400', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      school_id: '2099-3002',
      full_name: 'Weak',
      email: 'weak@test.test',
      password: 'abc',
    });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBeDefined();
  });
});

describe('POST /auth/login', () => {
  test('logs in a seeded account and returns a token', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      school_id: DEMO_SCHOOL_ID,
      password: DEMO_PASSWORD,
    });
    expect(res.status).toBe(200);
    expect(res.body.token).toMatch(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
    expect(res.body.token_type).toBe('Bearer');
    expect(res.body.user.password).toBeUndefined();
  });

  test('wrong password and unknown school ID give the same 401', async () => {
    const wrong = await request(app).post('/api/v1/auth/login').send({
      school_id: DEMO_SCHOOL_ID,
      password: 'Wrong-Pass-2026',
    });
    const nobody = await request(app).post('/api/v1/auth/login').send({
      school_id: '2099-9999',
      password: 'Wrong-Pass-2026',
    });
    expect(wrong.status).toBe(401);
    expect(nobody.status).toBe(401);
    expect(wrong.body.error.code).toBe(nobody.body.error.code);
    expect(wrong.body.error.message).toBe(nobody.body.error.message);
  });
});

describe('GET /auth/me', () => {
  test('returns the account for a valid token', async () => {
    const token = await bearer(DEMO_SCHOOL_ID);
    const res = await request(app).get('/api/v1/auth/me').set('Authorization', token);
    expect(res.status).toBe(200);
    expect(res.body.user.school_id).toBe(DEMO_SCHOOL_ID);
    expect(res.body.user.password).toBeUndefined();
  });

  test('no token answers 401', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('AUTH_REQUIRED');
  });

  test('an invalid token answers 401', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer invalid.token.here');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_TOKEN');
  });
});
