const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '../.env') });

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret';
process.env.JWT_REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET || 'test_jwt_refresh_secret';
process.env.NODE_ENV = 'test';

jest.setTimeout(60000);

beforeAll(async () => {
  const testUri = process.env.MONGO_URI_TEST;
  if (!testUri) {
    throw new Error(
      'MONGO_URI_TEST is not defined in server/.env. Refusing to run tests to protect production database.'
    );
  }

  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(testUri);
  }
});

beforeEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});
