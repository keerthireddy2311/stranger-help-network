const mongoose = require('mongoose');

jest.mock('mongoose', () => {
  const actualMongoose = jest.requireActual('mongoose');
  return {
    ...actualMongoose,
    model: jest.fn(),
    Schema: actualMongoose.Schema,
  };
});

describe('HelpRequest Model', () => {
  let helpRequestSchema;

  beforeAll(() => {
    mongoose.model.mockImplementation((name, schema) => {
      helpRequestSchema = schema;
      return {};
    });
    jest.isolateModules(() => {
      require('../../models/HelpRequest');
    });
  });

  describe('Schema Definition', () => {
    it('should have required requester field as ObjectId', () => {
      const field = helpRequestSchema.path('requester');
      expect(field).toBeDefined();
      expect(field.options.required).toBe(true);
    });

    it('should have required category field with valid enum values', () => {
      const field = helpRequestSchema.path('category');
      expect(field).toBeDefined();
      expect(field.options.required[0]).toBe(true);
      expect(field.options.enum).toEqual(
        ['directions', 'forms', 'translation', 'academic', 'emotional', 'digital']
      );
    });

    it('should have required title with max length 100', () => {
      const field = helpRequestSchema.path('title');
      expect(field).toBeDefined();
      expect(field.options.required[0]).toBe(true);
      expect(field.options.maxlength[0]).toBe(100);
    });

    it('should have required description with max length 500', () => {
      const field = helpRequestSchema.path('description');
      expect(field).toBeDefined();
      expect(field.options.required[0]).toBe(true);
      expect(field.options.maxlength[0]).toBe(500);
    });

    it('should have required type field with enum online/in-person', () => {
      const field = helpRequestSchema.path('type');
      expect(field).toBeDefined();
      expect(field.options.required).toBe(true);
      expect(field.options.enum).toEqual(['online', 'in-person']);
    });

    it('should have status field with correct enum and default', () => {
      const field = helpRequestSchema.path('status');
      expect(field.options.enum).toEqual(
        ['open', 'accepted', 'in-progress', 'completed', 'cancelled']
      );
      expect(field.options.default).toBe('open');
    });

    it('should have estimatedTime with default "10 mins"', () => {
      const field = helpRequestSchema.path('estimatedTime');
      expect(field.options.default).toBe('10 mins');
    });

    it('should have urgent field defaulting to false', () => {
      const field = helpRequestSchema.path('urgent');
      expect(field.options.default).toBe(false);
    });

    it('should define location with GeoJSON Point type', () => {
      const locationType = helpRequestSchema.path('location.type');
      expect(locationType.options.enum).toContain('Point');
    });

    it('should have expiresAt default to 24 hours from now', () => {
      const field = helpRequestSchema.path('expiresAt');
      expect(field.options.default).toBeDefined();
      // Call the default function and check it's roughly 24 hours from now
      const expiresAt = field.options.default();
      const expectedTime = Date.now() + 24 * 60 * 60 * 1000;
      expect(Math.abs(expiresAt.getTime() - expectedTime)).toBeLessThan(1000);
    });
  });

  describe('Instance Methods', () => {
    describe('isExpired', () => {
      it('should return true when expiresAt is in the past', () => {
        const method = helpRequestSchema.methods.isExpired;
        const context = {
          expiresAt: new Date(Date.now() - 1000)
        };
        expect(method.call(context)).toBe(true);
      });

      it('should return false when expiresAt is in the future', () => {
        const method = helpRequestSchema.methods.isExpired;
        const context = {
          expiresAt: new Date(Date.now() + 10000)
        };
        expect(method.call(context)).toBe(false);
      });
    });
  });

  describe('Indexes', () => {
    it('should define geospatial index on location', () => {
      const indexes = helpRequestSchema.indexes();
      const geoIndex = indexes.find(idx => idx[0]['location'] === '2dsphere');
      expect(geoIndex).toBeDefined();
    });

    it('should define compound index on status and createdAt', () => {
      const indexes = helpRequestSchema.indexes();
      const compoundIndex = indexes.find(
        idx => idx[0]['status'] === 1 && idx[0]['createdAt'] === -1
      );
      expect(compoundIndex).toBeDefined();
    });
  });
});
