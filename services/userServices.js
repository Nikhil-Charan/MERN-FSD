
const bcrypt = require('bcryptjs');
const User = require('../models/userSchema');

const SALT_ROUNDS = 12;

function validatePassword(password) {
  if (
    typeof password !== 'string' ||
    password.length < 8 ||
    !/[a-z]/.test(password) ||
    !/[A-Z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[^A-Za-z0-9]/.test(password)
  ) {
    const error = new Error(
      'Password must be at least 8 characters and include uppercase, lowercase, number, and special character'
    );
    error.statusCode = 400;
    throw error;
  }
}

async function createUser(data) {
  validatePassword(data.password);

  const password = await bcrypt.hash(data.password, SALT_ROUNDS);

  return User.create({
    ...data,
    password
  });
}

async function getUsers({ page = 1, limit = 10, search = '' } = {}) {
  const filter = search
    ? {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      }
    : {};

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    User.countDocuments(filter)
  ]);

  return {
    users,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit)
    }
  };
}

async function getUserById(id) {
  return User.findById(id).select('-password');
}

async function updateUser(id, data) {
  const updates = { ...data };

  if (updates.password !== undefined) {
    validatePassword(updates.password);
    updates.password = await bcrypt.hash(updates.password, SALT_ROUNDS);
  }

  return User.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
    context: 'query'
  }).select('-password');
}

async function deleteUser(id) {
  return User.findByIdAndDelete(id).select('-password');
}

module.exports = {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser
};
