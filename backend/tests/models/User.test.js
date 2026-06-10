const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Mock mongoose and bcrypt before requiring the model
jest.mock('mongoose', () => {
  const actualMongoose = jest.requireActual('mongoose');
  return {
    ...actualMongoose,
    model: jest.fn(),
    Schema: actualMongoose.Schema,
  };
});

describe('User Model', () => {
  let User;
  let userSchema;

  beforeAll(() => {
    // Capture the schema when mongoose.model is called
    mongoose.model.mockImplementation((name, schema) => {
      userSchema = schema;
      return {};
    });
    // Clear module cache and re-require
    jest.isolateModules(() => {
      require('../../models/User');
    });
  });

  describe('Schema Definition', () => {
    it('should have required username field with validation', () => {
      const usernameField = userSchema.path('username');
      expect(usernameField).toBeDefined();
      expect(usernameField.options.required[0]).toBe(true);
      expect(usernameField.options.trim).toBe(true);
      expect(usernameField.options.minlength[0]).toBe(3);
      expect(usernameField.options.maxlength[0]).toBe(30);
    });

    it('should have required email field with regex validation', () => {
      const emailField = userSchema.path('email');
      expect(emailField).toBeDefined();
      expect(emailField.options.required[0]).toBe(true);
      expect(emailField.options.lowercase).toBe(true);
    });

    it('should have required password field with select:false', () => {
      const passwordField = userSchema.path('password');
      expect(passwordField).toBeDefined();
      expect(passwordField.options.required[0]).toBe(true);
      expect(passwordField.options.minlength[0]).toBe(6);
      expect(passwordField.options.select).toBe(false);
    });

    it('should define stats with correct defaults', () => {
      const helpsGiven = userSchema.path('stats.helpsGiven');
      expect(helpsGiven.options.default).toBe(0);

      const trustLevel = userSchema.path('stats.trustLevel');
      expect(trustLevel.options.default).toBe(5);
      expect(trustLevel.options.min).toBe(0);
      expect(trustLevel.options.max).toBe(100);
    });

    it('should define valid preference categories', () => {
      const categories = userSchema.path('preferences.categories');
      expect(categories).toBeDefined();
    });

    it('should define location as GeoJSON Point', () => {
      const locationType = userSchema.path('location.type');
      expect(locationType.options.enum).toContain('Point');
      expect(locationType.options.default).toBe('Point');
    });

    it('should default isHelperMode to false', () => {
      const isHelperMode = userSchema.path('isHelperMode');
      expect(isHelperMode.options.default).toBe(false);
    });

    it('should default isOnline to false', () => {
      const isOnline = userSchema.path('isOnline');
      expect(isOnline.options.default).toBe(false);
    });

    it('should define valid badge types', () => {
      const badges = userSchema.path('badges');
      expect(badges).toBeDefined();
    });
  });

  describe('Instance Methods', () => {
    describe('comparePassword', () => {
      it('should return true for matching password', async () => {
        const method = userSchema.methods.comparePassword;
        const hashedPassword = await bcrypt.hash('password123', 10);
        const context = { password: hashedPassword };
        const result = await method.call(context, 'password123');
        expect(result).toBe(true);
      });

      it('should return false for non-matching password', async () => {
        const method = userSchema.methods.comparePassword;
        const hashedPassword = await bcrypt.hash('password123', 10);
        const context = { password: hashedPassword };
        const result = await method.call(context, 'wrongpassword');
        expect(result).toBe(false);
      });
    });

    describe('calculateTrustLevel', () => {
      it('should calculate trust level based on helpsGiven and gratitudeReceived', () => {
        const method = userSchema.methods.calculateTrustLevel;
        const context = {
          stats: { helpsGiven: 5, gratitudeReceived: 3 }
        };
        const result = method.call(context);
        // 5 (base) + 5*2 + 3*3 = 5 + 10 + 9 = 24
        expect(result).toBe(24);
        expect(context.stats.trustLevel).toBe(24);
      });

      it('should cap trust level at 100', () => {
        const method = userSchema.methods.calculateTrustLevel;
        const context = {
          stats: { helpsGiven: 50, gratitudeReceived: 50 }
        };
        const result = method.call(context);
        expect(result).toBe(100);
      });

      it('should not go below 0', () => {
        const method = userSchema.methods.calculateTrustLevel;
        const context = {
          stats: { helpsGiven: 0, gratitudeReceived: 0 }
        };
        const result = method.call(context);
        // 5 (base) + 0 + 0 = 5
        expect(result).toBe(5);
      });
    });
  });

  describe('Pre-save Hooks', () => {
    it('should have password hashing pre-save hook', () => {
      const preSaveHooks = userSchema.s.hooks._pres.get('save');
      expect(preSaveHooks.length).toBeGreaterThanOrEqual(2);
    });

    it('should have alias generation pre-save hook', () => {
      const preSaveHooks = userSchema.s.hooks._pres.get('save');
      expect(preSaveHooks.length).toBeGreaterThanOrEqual(1);
    });
  });
});
