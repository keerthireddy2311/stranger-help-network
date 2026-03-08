require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const HelpRequest = require('../models/HelpRequest');

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log('MongoDB Connected for seeding');

    // Clear existing data
    await User.deleteMany({});
    await HelpRequest.deleteMany({});
    console.log('Cleared existing data');

    // Create sample users
    const users = await User.create([
      {
        username: 'john_helper',
        email: 'john@example.com',
        password: 'password123',
        helperMode: true,
        stats: {
          helpsGiven: 15,
          gratitudeReceived: 12,
          trustLevel: 25
        },
        location: {
          type: 'Point',
          coordinates: [-122.4194, 37.7749], // San Francisco
          city: 'San Francisco',
          country: 'USA'
        },
        preferences: {
          categories: ['directions', 'forms', 'translation'],
          maxDistance: 5000
        }
      },
      {
        username: 'sarah_seeker',
        email: 'sarah@example.com',
        password: 'password123',
        helperMode: false,
        stats: {
          helpsReceived: 5,
          trustLevel: 10
        },
        location: {
          type: 'Point',
          coordinates: [-122.4184, 37.7739],
          city: 'San Francisco',
          country: 'USA'
        }
      },
      {
        username: 'mike_both',
        email: 'mike@example.com',
        password: 'password123',
        helperMode: true,
        stats: {
          helpsGiven: 8,
          helpsReceived: 3,
          gratitudeReceived: 7,
          trustLevel: 18
        },
        location: {
          type: 'Point',
          coordinates: [-122.4174, 37.7729],
          city: 'San Francisco',
          country: 'USA'
        },
        preferences: {
          categories: ['academic', 'digital', 'emotional'],
          maxDistance: 10000
        }
      }
    ]);

    console.log(`Created ${users.length} users`);

    // Create sample help requests
    const helpRequests = await HelpRequest.create([
      {
        requester: users[1]._id,
        category: 'directions',
        title: 'Need help finding campus library',
        description: 'New to campus, need directions to the main library building',
        type: 'in-person',
        location: {
          type: 'Point',
          coordinates: [-122.4184, 37.7739],
          address: 'Mission District, San Francisco'
        },
        estimatedTime: 5,
        urgent: false,
        status: 'open'
      },
      {
        requester: users[1]._id,
        category: 'translation',
        title: 'Help translating form to English',
        description: 'Government form in Spanish, need quick translation to understand the requirements',
        type: 'online',
        estimatedTime: 10,
        urgent: true,
        status: 'open'
      },
      {
        requester: users[2]._id,
        category: 'forms',
        title: 'Assistance with online application',
        description: 'Struggling with scholarship application form, need guidance on what information to include',
        type: 'online',
        estimatedTime: 15,
        urgent: false,
        status: 'open'
      },
      {
        requester: users[1]._id,
        category: 'emotional',
        title: 'Just need someone to talk to',
        description: 'Feeling overwhelmed with new city life, need some reassurance and friendly advice',
        type: 'online',
        estimatedTime: 10,
        urgent: false,
        status: 'open'
      },
      {
        requester: users[2]._id,
        category: 'digital',
        title: 'Help setting up email account',
        description: 'Need help creating and setting up a professional email account for job applications',
        type: 'online',
        estimatedTime: 10,
        urgent: false,
        status: 'open'
      },
      {
        requester: users[1]._id,
        category: 'academic',
        title: 'Math homework explanation needed',
        description: 'Stuck on calculus problems, need someone to explain the concepts',
        type: 'online',
        estimatedTime: 20,
        urgent: false,
        status: 'open'
      }
    ]);

    console.log(`Created ${helpRequests.length} help requests`);

    console.log('\n=== Seed Data Summary ===');
    console.log('Users created:');
    users.forEach(user => {
      console.log(`  - ${user.username} (${user.email}) - ${user.helperMode ? 'Helper' : 'Seeker'} Mode`);
    });
    
    console.log('\nHelp Requests created:');
    helpRequests.forEach(request => {
      console.log(`  - ${request.title} (${request.category}, ${request.type})`);
    });

    console.log('\n✅ Database seeded successfully!');
    console.log('\nTest Credentials:');
    console.log('  Email: john@example.com');
    console.log('  Password: password123');
    console.log('\n  Email: sarah@example.com');
    console.log('  Password: password123');
    console.log('\n  Email: mike@example.com');
    console.log('  Password: password123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
