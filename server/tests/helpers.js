const User = require('../models/User');
const generateToken = require('../utils/generateToken');

const seedUsers = async () => {
  const adminUser = await User.create({
    name: 'Admin User',
    email: 'admin@test.com',
    password: 'Password123',
    role: 'admin',
  });

  const managerUser = await User.create({
    name: 'Manager User',
    email: 'manager@test.com',
    password: 'Password123',
    role: 'manager',
  });

  const cashierUser = await User.create({
    name: 'Cashier User',
    email: 'cashier@test.com',
    password: 'Password123',
    role: 'cashier',
  });

  return {
    adminUser,
    managerUser,
    cashierUser,
    adminToken: generateToken(adminUser._id),
    managerToken: generateToken(managerUser._id),
    cashierToken: generateToken(cashierUser._id),
  };
};

module.exports = { seedUsers };
