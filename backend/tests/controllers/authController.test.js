const jwt = require('jsonwebtoken');

jest.mock('../../models/User');
jest.mock('jsonwebtoken');

const User = require('../../models/User');
const { register, login, getMe, logout } = require('../../controllers/authController');

describe('Auth Controller', () => {
  let req, res;

  beforeEach(() => {
    process.env.JWT_SECRET = 'test-secret';
    process.env.JWT_EXPIRE = '30d';
    req = { body: {}, user: { _id: 'user123' } };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should return 400 if user already exists', async () => {
      req.body = { username: 'test', email: 'test@test.com', password: 'pass123' };
      User.findOne.mockResolvedValue({ email: 'test@test.com' });

      await register(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'User already exists' });
    });

    it('should create user and return 201 with token on success', async () => {
      req.body = { username: 'newuser', email: 'new@test.com', password: 'pass123' };
      User.findOne.mockResolvedValue(null);
      const mockUser = {
        _id: 'new-id',
        username: 'newuser',
        email: 'new@test.com',
        alias: 'Helper_1234',
        stats: { helpsGiven: 0, trustLevel: 5 },
      };
      User.create.mockResolvedValue(mockUser);
      jwt.sign.mockReturnValue('mock-token');

      await register(req, res);

      expect(User.create).toHaveBeenCalledWith({
        username: 'newuser',
        email: 'new@test.com',
        password: 'pass123',
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        _id: 'new-id',
        username: 'newuser',
        token: 'mock-token',
      }));
    });

    it('should return 500 on database error', async () => {
      req.body = { username: 'test', email: 'test@test.com', password: 'pass123' };
      User.findOne.mockRejectedValue(new Error('DB error'));

      await register(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: 'DB error' });
    });
  });

  describe('login', () => {
    it('should return token on valid credentials', async () => {
      req.body = { email: 'test@test.com', password: 'pass123' };
      const mockUser = {
        _id: 'user-id',
        username: 'testuser',
        email: 'test@test.com',
        alias: 'Helper_1234',
        stats: { helpsGiven: 5 },
        isHelperMode: true,
        isOnline: false,
        lastActive: null,
        comparePassword: jest.fn().mockResolvedValue(true),
        save: jest.fn().mockResolvedValue(true),
      };
      User.findOne.mockReturnValue({
        select: jest.fn().mockResolvedValue(mockUser),
      });
      jwt.sign.mockReturnValue('login-token');

      await login(req, res);

      expect(mockUser.isOnline).toBe(true);
      expect(mockUser.save).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        _id: 'user-id',
        token: 'login-token',
      }));
    });

    it('should return 401 on invalid credentials', async () => {
      req.body = { email: 'test@test.com', password: 'wrongpass' };
      const mockUser = {
        comparePassword: jest.fn().mockResolvedValue(false),
      };
      User.findOne.mockReturnValue({
        select: jest.fn().mockResolvedValue(mockUser),
      });

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: 'Invalid credentials' });
    });

    it('should return 401 when user not found', async () => {
      req.body = { email: 'nonexistent@test.com', password: 'pass123' };
      User.findOne.mockReturnValue({
        select: jest.fn().mockResolvedValue(null),
      });

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ message: 'Invalid credentials' });
    });

    it('should return 500 on database error', async () => {
      req.body = { email: 'test@test.com', password: 'pass123' };
      User.findOne.mockReturnValue({
        select: jest.fn().mockRejectedValue(new Error('Connection failed')),
      });

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: 'Connection failed' });
    });
  });

  describe('getMe', () => {
    it('should return current user', async () => {
      const mockUser = { _id: 'user123', username: 'me', email: 'me@test.com' };
      User.findById.mockResolvedValue(mockUser);

      await getMe(req, res);

      expect(User.findById).toHaveBeenCalledWith('user123');
      expect(res.json).toHaveBeenCalledWith(mockUser);
    });

    it('should return 500 on error', async () => {
      User.findById.mockRejectedValue(new Error('Not found'));

      await getMe(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('logout', () => {
    it('should set user offline and disable helper mode', async () => {
      const mockUser = {
        isOnline: true,
        isHelperMode: true,
        save: jest.fn().mockResolvedValue(true),
      };
      User.findById.mockResolvedValue(mockUser);

      await logout(req, res);

      expect(mockUser.isOnline).toBe(false);
      expect(mockUser.isHelperMode).toBe(false);
      expect(mockUser.save).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({ message: 'Logged out successfully' });
    });

    it('should return 500 on error', async () => {
      User.findById.mockRejectedValue(new Error('DB error'));

      await logout(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });
});
