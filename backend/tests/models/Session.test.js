const mongoose = require('mongoose');

jest.mock('mongoose', () => {
  const actualMongoose = jest.requireActual('mongoose');
  return {
    ...actualMongoose,
    model: jest.fn(),
    Schema: actualMongoose.Schema,
  };
});

describe('Session Model', () => {
  let sessionSchema;

  beforeAll(() => {
    mongoose.model.mockImplementation((name, schema) => {
      sessionSchema = schema;
      return {};
    });
    jest.isolateModules(() => {
      require('../../models/Session');
    });
  });

  describe('Schema Definition', () => {
    it('should have required helpRequest field', () => {
      const field = sessionSchema.path('helpRequest');
      expect(field).toBeDefined();
      expect(field.options.required).toBe(true);
    });

    it('should have required requester field', () => {
      const field = sessionSchema.path('requester');
      expect(field).toBeDefined();
      expect(field.options.required).toBe(true);
    });

    it('should have required helper field', () => {
      const field = sessionSchema.path('helper');
      expect(field).toBeDefined();
      expect(field.options.required).toBe(true);
    });

    it('should define messages array with required fields', () => {
      const messagesSchema = sessionSchema.path('messages');
      expect(messagesSchema).toBeDefined();
    });

    it('should have status field with correct enum and default', () => {
      const field = sessionSchema.path('status');
      expect(field.options.enum).toEqual(
        ['active', 'completed', 'expired', 'panic-exited']
      );
      expect(field.options.default).toBe('active');
    });

    it('should default gratitudeSent to false', () => {
      const field = sessionSchema.path('gratitudeSent');
      expect(field.options.default).toBe(false);
    });

    it('should have expiresAt default to 15 minutes from now', () => {
      const field = sessionSchema.path('expiresAt');
      const expiresAt = field.options.default();
      const expectedTime = Date.now() + 15 * 60 * 1000;
      expect(Math.abs(expiresAt.getTime() - expectedTime)).toBeLessThan(1000);
    });

    it('should define rating fields', () => {
      const helpfulness = sessionSchema.path('rating.helpfulness');
      const communication = sessionSchema.path('rating.communication');
      const overall = sessionSchema.path('rating.overall');
      expect(helpfulness).toBeDefined();
      expect(communication).toBeDefined();
      expect(overall).toBeDefined();
    });
  });

  describe('Instance Methods', () => {
    describe('isExpired', () => {
      it('should return true when expired and status is active', () => {
        const method = sessionSchema.methods.isExpired;
        const context = {
          expiresAt: new Date(Date.now() - 1000),
          status: 'active'
        };
        expect(method.call(context)).toBe(true);
      });

      it('should return false when not expired', () => {
        const method = sessionSchema.methods.isExpired;
        const context = {
          expiresAt: new Date(Date.now() + 10000),
          status: 'active'
        };
        expect(method.call(context)).toBe(false);
      });

      it('should return false when expired but status is not active', () => {
        const method = sessionSchema.methods.isExpired;
        const context = {
          expiresAt: new Date(Date.now() - 1000),
          status: 'completed'
        };
        expect(method.call(context)).toBe(false);
      });
    });

    describe('addMessage', () => {
      it('should push message and call save', async () => {
        const method = sessionSchema.methods.addMessage;
        const context = {
          messages: [],
          save: jest.fn().mockResolvedValue(true)
        };
        const senderId = new mongoose.Types.ObjectId();
        await method.call(context, senderId, 'helper', 'Hello!');
        expect(context.messages).toHaveLength(1);
        expect(context.messages[0].sender).toBe(senderId);
        expect(context.messages[0].senderType).toBe('helper');
        expect(context.messages[0].text).toBe('Hello!');
        expect(context.save).toHaveBeenCalled();
      });
    });
  });

  describe('Indexes', () => {
    it('should define compound index on status and expiresAt', () => {
      const indexes = sessionSchema.indexes();
      const compoundIndex = indexes.find(
        idx => idx[0]['status'] === 1 && idx[0]['expiresAt'] === 1
      );
      expect(compoundIndex).toBeDefined();
    });
  });
});
