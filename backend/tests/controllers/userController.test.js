jest.mock('../../models/User');

const User = require('../../models/User');
const { updateProfile, toggleHelperMode, getStats } = require('../../controllers/userController');

describe('User Controller', () => {
  let req, res;

  beforeEach(() => {
    req = {
      body: {},
      user: { _id: 'user123' },
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    jest.clearAllMocks();
  });

  describe('updateProfile', () => {
    it('should update user profile and return updated user', async () => {
      req.body = {
        username: 'newname',
        preferences: { categories: ['academic'] },
        location: { type: 'Point', coordinates: [1, 2] },
      };
      const mockUser = {
        _id: 'user123',
        username: 'oldname',
        email: 'test@test.com',
        alias: 'Helper_123',
        stats: { helpsGiven: 0, trustLevel: 5 },
        preferences: {},
        location: {},
        save: jest.fn().mockImplementation(function () {
          return Promise.resolve(this);
        }),
      };
      User.findById.mockResolvedValue(mockUser);

      await updateProfile(req, res);

      expect(mockUser.username).toBe('newname');
      expect(mockUser.preferences).toEqual({ categories: ['academic'] });
      expect(mockUser.save).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        _id: 'user123',
        username: 'newname',
      }));
    });

    it('should keep existing values when body fields are absent', async () => {
      req.body = {};
      const mockUser = {
        _id: 'user123',
        username: 'existing',
        email: 'test@test.com',
        alias: 'Helper_123',
        stats: { helpsGiven: 0 },
        preferences: { categories: ['digital'] },
        location: { type: 'Point', coordinates: [0, 0] },
        save: jest.fn().mockImplementation(function () {
          return Promise.resolve(this);
        }),
      };
      User.findById.mockResolvedValue(mockUser);

      await updateProfile(req, res);

      expect(mockUser.username).toBe('existing');
      expect(mockUser.preferences).toEqual({ categories: ['digital'] });
    });

    it('should return 404 if user not found', async () => {
      User.findById.mockResolvedValue(null);

      await updateProfile(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'User not found' });
    });

    it('should return 500 on error', async () => {
      User.findById.mockRejectedValue(new Error('DB error'));

      await updateProfile(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('toggleHelperMode', () => {
    it('should toggle helper mode from false to true', async () => {
      const mockUser = {
        isHelperMode: false,
        save: jest.fn().mockResolvedValue(true),
      };
      User.findById.mockResolvedValue(mockUser);

      await toggleHelperMode(req, res);

      expect(mockUser.isHelperMode).toBe(true);
      expect(mockUser.save).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({ isHelperMode: true });
    });

    it('should toggle helper mode from true to false', async () => {
      const mockUser = {
        isHelperMode: true,
        save: jest.fn().mockResolvedValue(true),
      };
      User.findById.mockResolvedValue(mockUser);

      await toggleHelperMode(req, res);

      expect(mockUser.isHelperMode).toBe(false);
      expect(res.json).toHaveBeenCalledWith({ isHelperMode: false });
    });

    it('should return 404 if user not found', async () => {
      User.findById.mockResolvedValue(null);

      await toggleHelperMode(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'User not found' });
    });

    it('should return 500 on error', async () => {
      User.findById.mockRejectedValue(new Error('DB error'));

      await toggleHelperMode(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getStats', () => {
    it('should return user stats and badges', async () => {
      const mockUser = {
        stats: { helpsGiven: 10, gratitudeReceived: 5, trustLevel: 35 },
        badges: ['first-help', 'helpful-neighbor'],
      };
      User.findById.mockResolvedValue(mockUser);

      await getStats(req, res);

      expect(res.json).toHaveBeenCalledWith({
        stats: mockUser.stats,
        badges: mockUser.badges,
      });
    });

    it('should return 404 if user not found', async () => {
      User.findById.mockResolvedValue(null);

      await getStats(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'User not found' });
    });

    it('should return 500 on error', async () => {
      User.findById.mockRejectedValue(new Error('DB error'));

      await getStats(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });
});
