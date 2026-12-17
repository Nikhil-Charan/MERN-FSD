const mongoose = require('mongoose');
const userService = require('../services/userServices');

function validId(id) {
  return mongoose.isValidObjectId(id);
}

exports.createUser = async (req, res, next) => {
  try {
    const allowed = ['name', 'email', 'password', 'age', 'role'];
    const data = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    const user = await userService.createUser(data);
    res.status(201).json({ message: 'User created successfully', user });
  } catch (error) { next(error); }
};

/*exports.getUsers = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
    const result = await userService.getUsers({ page, limit, search: String(req.query.search || '').trim() });
    res.status(200).json({ message: 'Users retrieved successfully', ...result });
  } catch (error) { next(error); }
};*/

exports.getUsers = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);

    const result = await userService.getUsers({
      page,
      limit,
      search: String(req.query.search || '').trim()
    });

    const safeUsers = result.users.map(user => {
      const userObject = user.toObject();
      delete userObject.password;
      delete userObject.passwordHash;
      return userObject;
    });

    res.status(200).json({
      message: 'Users retrieved successfully',
      users: safeUsers,
      pagination: result.pagination
    });
  } catch (error) {
    next(error);
  }
};

exports.getUserById = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid user ID' });
    const user = await userService.getUserById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json({ message: 'User retrieved successfully', user });
  } catch (error) { next(error); }
};

exports.updateUser = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid user ID' });
    const allowed = ['name', 'email', 'password', 'age', 'role'];
    const data = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    if (!Object.keys(data).length) return res.status(400).json({ message: 'Provide at least one valid field to update' });
    const user = await userService.updateUser(req.params.id, data);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json({ message: 'User updated successfully', user });
  } catch (error) { next(error); }
};

exports.deleteUser = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid user ID' });
    const user = await userService.deleteUser(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json({ message: 'User deleted successfully', userId: user._id });
  } catch (error) { next(error); }
};
