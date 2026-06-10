jest.mock('../../models/Session');
jest.mock('../../models/HelpRequest');
jest.mock('../../models/User');

const Session = require('../../models/Session');
const HelpRequest = require('../../models/HelpRequest');
const User = require('../../models/User');
const {
  createSession,
  getActiveSession,
  addMessage,
  completeSession,
  panicExit,
} = require('../../controllers/sessionController');

describe('Session Controller', () => {
  let req, res;

  beforeEach(() => {
    req = {
      body: {},
      params: {},
      user: { _id: 'user123' },
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    jest.clearAllMocks();
  });

  describe('createSession', () => {
    it('should create a session when help request is accepted', async () => {
      req.body = { helpRequestId: 'hr-id' };
      const mockHelpRequest = {
        _id: 'hr-id',
        status: 'accepted',
        requester: 'requester-id',
        helper: 'helper-id',
        save: jest.fn().mockResolvedValue(true),
      };
      HelpRequest.findById.mockResolvedValue(mockHelpRequest);

      const mockSession = { _id: 'session-id' };
      Session.create.mockResolvedValue(mockSession);
      Session.findById.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockReturnValue({
            populate: jest.fn().mockResolvedValue({ ...mockSession, requester: { alias: 'H1' } }),
          }),
        }),
      });

      await createSession(req, res);

      expect(Session.create).toHaveBeenCalledWith({
        helpRequest: 'hr-id',
        requester: 'requester-id',
        helper: 'helper-id',
      });
      expect(mockHelpRequest.status).toBe('in-progress');
      expect(mockHelpRequest.save).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
    });

    it('should return 404 if help request not found', async () => {
      req.body = { helpRequestId: 'nonexistent' };
      HelpRequest.findById.mockResolvedValue(null);

      await createSession(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Help request not found' });
    });

    it('should return 400 if help request is not accepted', async () => {
      req.body = { helpRequestId: 'hr-id' };
      HelpRequest.findById.mockResolvedValue({ status: 'open' });

      await createSession(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: 'Help request must be accepted first' });
    });

    it('should return 500 on error', async () => {
      req.body = { helpRequestId: 'hr-id' };
      HelpRequest.findById.mockRejectedValue(new Error('DB error'));

      await createSession(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getActiveSession', () => {
    it('should return active session for user', async () => {
      const mockSession = { _id: 'session-id', status: 'active' };
      Session.findOne.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockReturnValue({
            populate: jest.fn().mockResolvedValue(mockSession),
          }),
        }),
      });

      await getActiveSession(req, res);

      expect(res.json).toHaveBeenCalledWith(mockSession);
    });

    it('should return null if no active session', async () => {
      Session.findOne.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockReturnValue({
            populate: jest.fn().mockResolvedValue(null),
          }),
        }),
      });

      await getActiveSession(req, res);

      expect(res.json).toHaveBeenCalledWith(null);
    });

    it('should return 500 on error', async () => {
      Session.findOne.mockReturnValue({
        populate: jest.fn().mockReturnValue({
          populate: jest.fn().mockReturnValue({
            populate: jest.fn().mockRejectedValue(new Error('DB error')),
          }),
        }),
      });

      await getActiveSession(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('addMessage', () => {
    it('should add message to session as requester', async () => {
      req.params.id = 'session-id';
      req.body = { text: 'Hello!' };
      req.user._id = 'requester-id';
      const mockSession = {
        _id: 'session-id',
        requester: { toString: () => 'requester-id' },
        helper: { toString: () => 'helper-id' },
        addMessage: jest.fn().mockResolvedValue(true),
      };
      Session.findById
        .mockResolvedValueOnce(mockSession)
        .mockReturnValueOnce({
          populate: jest.fn().mockReturnValue({
            populate: jest.fn().mockResolvedValue({ ...mockSession, messages: [{ text: 'Hello!' }] }),
          }),
        });

      await addMessage(req, res);

      expect(mockSession.addMessage).toHaveBeenCalledWith('requester-id', 'requester', 'Hello!');
    });

    it('should add message as helper', async () => {
      req.params.id = 'session-id';
      req.body = { text: 'Hi there!' };
      req.user._id = 'helper-id';
      const mockSession = {
        _id: 'session-id',
        requester: { toString: () => 'requester-id' },
        helper: { toString: () => 'helper-id' },
        addMessage: jest.fn().mockResolvedValue(true),
      };
      Session.findById
        .mockResolvedValueOnce(mockSession)
        .mockReturnValueOnce({
          populate: jest.fn().mockReturnValue({
            populate: jest.fn().mockResolvedValue(mockSession),
          }),
        });

      await addMessage(req, res);

      expect(mockSession.addMessage).toHaveBeenCalledWith('helper-id', 'helper', 'Hi there!');
    });

    it('should return 404 if session not found', async () => {
      req.params.id = 'nonexistent';
      req.body = { text: 'Hello!' };
      Session.findById.mockResolvedValue(null);

      await addMessage(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Session not found' });
    });
  });

  describe('completeSession', () => {
    it('should complete session and update gratitude', async () => {
      req.params.id = 'session-id';
      req.user._id = 'requester-id';
      req.body = { gratitude: true, rating: { helpfulness: 5, overall: 5 } };
      const mockSession = {
        _id: 'session-id',
        requester: { toString: () => 'requester-id' },
        helper: 'helper-id',
        helpRequest: 'hr-id',
        status: 'active',
        save: jest.fn().mockResolvedValue(true),
      };
      Session.findById.mockResolvedValue(mockSession);

      const mockHelper = {
        stats: { gratitudeReceived: 2 },
        calculateTrustLevel: jest.fn(),
        save: jest.fn().mockResolvedValue(true),
      };
      User.findById.mockResolvedValue(mockHelper);

      const mockHelpRequest = {
        status: 'in-progress',
        save: jest.fn().mockResolvedValue(true),
      };
      HelpRequest.findById.mockResolvedValue(mockHelpRequest);

      await completeSession(req, res);

      expect(mockSession.status).toBe('completed');
      expect(mockSession.gratitudeSent).toBe(true);
      expect(mockHelper.stats.gratitudeReceived).toBe(3);
      expect(mockHelper.calculateTrustLevel).toHaveBeenCalled();
      expect(mockHelpRequest.status).toBe('completed');
      expect(res.json).toHaveBeenCalledWith(mockSession);
    });

    it('should complete session without gratitude when user is helper', async () => {
      req.params.id = 'session-id';
      req.user._id = 'helper-id';
      req.body = { gratitude: true };
      const mockSession = {
        _id: 'session-id',
        requester: { toString: () => 'requester-id' },
        helper: 'helper-id',
        helpRequest: 'hr-id',
        status: 'active',
        save: jest.fn().mockResolvedValue(true),
      };
      Session.findById.mockResolvedValue(mockSession);
      HelpRequest.findById.mockResolvedValue({
        status: 'in-progress',
        save: jest.fn().mockResolvedValue(true),
      });

      await completeSession(req, res);

      expect(mockSession.status).toBe('completed');
      expect(mockSession.gratitudeSent).toBeUndefined();
    });

    it('should return 404 if session not found', async () => {
      req.params.id = 'nonexistent';
      Session.findById.mockResolvedValue(null);

      await completeSession(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  describe('panicExit', () => {
    it('should set session status to panic-exited', async () => {
      req.params.id = 'session-id';
      const mockSession = {
        _id: 'session-id',
        status: 'active',
        save: jest.fn().mockResolvedValue(true),
      };
      Session.findById.mockResolvedValue(mockSession);

      await panicExit(req, res);

      expect(mockSession.status).toBe('panic-exited');
      expect(mockSession.endTime).toBeDefined();
      expect(mockSession.save).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({ message: 'Session ended safely' });
    });

    it('should return 404 if session not found', async () => {
      req.params.id = 'nonexistent';
      Session.findById.mockResolvedValue(null);

      await panicExit(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should return 500 on error', async () => {
      req.params.id = 'session-id';
      Session.findById.mockRejectedValue(new Error('DB error'));

      await panicExit(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });
});
