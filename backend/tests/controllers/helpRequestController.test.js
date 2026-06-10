jest.mock('../../models/HelpRequest');
jest.mock('../../models/User');

const HelpRequest = require('../../models/HelpRequest');
const User = require('../../models/User');

// Read the full controller file to get all exports
const {
  createHelpRequest,
  getHelpRequests,
  getHelpRequest,
  acceptHelpRequest,
  completeHelpRequest,
  cancelHelpRequest,
} = require('../../controllers/helpRequestController');

describe('HelpRequest Controller', () => {
  let req, res;

  beforeEach(() => {
    req = {
      body: {},
      params: {},
      query: {},
      user: {
        _id: 'user123',
        location: { coordinates: [0, 0] },
        preferences: { maxDistance: 5000 },
      },
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    jest.clearAllMocks();
  });

  describe('createHelpRequest', () => {
    it('should create a help request and return 201', async () => {
      req.body = {
        category: 'directions',
        title: 'Need help',
        description: 'Need directions to the library',
        type: 'online',
        estimatedTime: '10 mins',
        urgent: false,
      };
      const mockCreated = { _id: 'req-id', ...req.body };
      HelpRequest.create.mockResolvedValue(mockCreated);
      HelpRequest.findById.mockReturnValue({
        populate: jest.fn().mockResolvedValue({ ...mockCreated, requester: { alias: 'Helper_1' } }),
      });

      await createHelpRequest(req, res);

      expect(HelpRequest.create).toHaveBeenCalledWith(expect.objectContaining({
        requester: 'user123',
        category: 'directions',
        title: 'Need help',
      }));
      expect(res.status).toHaveBeenCalledWith(201);
    });

    it('should return 500 on error', async () => {
      req.body = { category: 'directions', title: 'X', description: 'Y', type: 'online' };
      HelpRequest.create.mockRejectedValue(new Error('Validation failed'));

      await createHelpRequest(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getHelpRequests', () => {
    it('should return filtered help requests', async () => {
      req.query = { category: 'academic', type: 'online', urgent: 'true' };
      req.user.location = null; // no location
      const mockRequests = [{ _id: 'r1' }, { _id: 'r2' }];
      HelpRequest.find.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          sort: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue(mockRequests),
          }),
        }),
      });

      await getHelpRequests(req, res);

      expect(HelpRequest.find).toHaveBeenCalledWith(expect.objectContaining({
        status: 'open',
        category: 'academic',
        type: 'online',
        urgent: true,
      }));
      expect(res.json).toHaveBeenCalledWith(mockRequests);
    });

    it('should return 500 on error', async () => {
      HelpRequest.find.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          sort: jest.fn().mockReturnValue({
            limit: jest.fn().mockRejectedValue(new Error('DB error')),
          }),
        }),
      });

      await getHelpRequests(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getHelpRequest', () => {
    it('should return a single help request', async () => {
      req.params.id = 'req-id';
      const mockRequest = { _id: 'req-id', title: 'Help me' };
      HelpRequest.findById.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(mockRequest),
        }),
      });

      await getHelpRequest(req, res);

      expect(res.json).toHaveBeenCalledWith(mockRequest);
    });

    it('should return 404 if not found', async () => {
      req.params.id = 'nonexistent';
      HelpRequest.findById.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockResolvedValue(null),
        }),
      });

      await getHelpRequest(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Help request not found' });
    });
  });

  describe('acceptHelpRequest', () => {
    it('should accept a request and update status', async () => {
      req.params.id = 'req-id';
      req.user._id = 'helper-id';
      const mockRequest = {
        _id: 'req-id',
        status: 'open',
        requester: { toString: () => 'requester-id' },
        save: jest.fn().mockResolvedValue(true),
      };
      HelpRequest.findById
        .mockResolvedValueOnce(mockRequest)
        .mockReturnValueOnce({
          populate: jest.fn().mockReturnValue({
            populate: jest.fn().mockResolvedValue({ ...mockRequest, helper: { alias: 'H' } }),
          }),
        });

      await acceptHelpRequest(req, res);

      expect(mockRequest.helper).toBe('helper-id');
      expect(mockRequest.status).toBe('accepted');
      expect(mockRequest.save).toHaveBeenCalled();
    });

    it('should return 404 if request not found', async () => {
      req.params.id = 'nonexistent';
      HelpRequest.findById.mockResolvedValue(null);

      await acceptHelpRequest(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should return 400 if request is not open', async () => {
      req.params.id = 'req-id';
      HelpRequest.findById.mockResolvedValue({
        _id: 'req-id',
        status: 'accepted',
        requester: { toString: () => 'other-id' },
      });

      await acceptHelpRequest(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'Help request is not available' });
    });

    it('should return 400 if user tries to accept own request', async () => {
      req.params.id = 'req-id';
      req.user._id = 'user123';
      HelpRequest.findById.mockResolvedValue({
        _id: 'req-id',
        status: 'open',
        requester: { toString: () => 'user123' },
      });

      await acceptHelpRequest(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'You cannot accept your own request' });
    });
  });

  describe('completeHelpRequest', () => {
    it('should complete request and update stats', async () => {
      req.params.id = 'req-id';
      req.user._id = 'helper-id';
      const mockRequest = {
        _id: 'req-id',
        status: 'accepted',
        helper: { toString: () => 'helper-id' },
        requester: 'requester-id',
        save: jest.fn().mockResolvedValue(true),
      };
      HelpRequest.findById.mockResolvedValue(mockRequest);

      const mockHelper = {
        stats: { helpsGiven: 3 },
        calculateTrustLevel: jest.fn(),
        save: jest.fn().mockResolvedValue(true),
      };
      const mockRequester = {
        stats: { helpsReceived: 1 },
        save: jest.fn().mockResolvedValue(true),
      };
      User.findById
        .mockResolvedValueOnce(mockHelper)
        .mockResolvedValueOnce(mockRequester);

      await completeHelpRequest(req, res);

      expect(mockRequest.status).toBe('completed');
      expect(mockHelper.stats.helpsGiven).toBe(4);
      expect(mockHelper.calculateTrustLevel).toHaveBeenCalled();
      expect(mockRequester.stats.helpsReceived).toBe(2);
      expect(res.json).toHaveBeenCalledWith(mockRequest);
    });

    it('should return 403 if user is not the helper', async () => {
      req.params.id = 'req-id';
      req.user._id = 'someone-else';
      HelpRequest.findById.mockResolvedValue({
        _id: 'req-id',
        helper: { toString: () => 'helper-id' },
        requester: 'requester-id',
      });

      await completeHelpRequest(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ message: 'Not authorized' });
    });

    it('should return 404 if not found', async () => {
      req.params.id = 'nonexistent';
      HelpRequest.findById.mockResolvedValue(null);

      await completeHelpRequest(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  describe('cancelHelpRequest', () => {
    it('should cancel request and return success', async () => {
      req.params.id = 'req-id';
      req.user._id = 'user123';
      const mockRequest = {
        _id: 'req-id',
        requester: { toString: () => 'user123' },
        status: 'open',
        save: jest.fn().mockResolvedValue(true),
      };
      HelpRequest.findById.mockResolvedValue(mockRequest);

      await cancelHelpRequest(req, res);

      expect(mockRequest.status).toBe('cancelled');
      expect(mockRequest.save).toHaveBeenCalled();
    });

    it('should return 403 if user is not requester', async () => {
      req.params.id = 'req-id';
      req.user._id = 'someone-else';
      HelpRequest.findById.mockResolvedValue({
        _id: 'req-id',
        requester: { toString: () => 'user123' },
      });

      await cancelHelpRequest(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ message: 'Not authorized' });
    });

    it('should return 404 if not found', async () => {
      req.params.id = 'nonexistent';
      HelpRequest.findById.mockResolvedValue(null);

      await cancelHelpRequest(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });
});
