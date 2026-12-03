const authService = require('../services/authService');
const catchAsync = require('../utils/catchAsync');

const signup = catchAsync(async (req, res) => {
  const result = await authService.signup(req.body);
  res.status(201).json(result);
});

const login = catchAsync(async (req, res) => {
  const result = await authService.login(req.body);
  res.status(200).json(result);
});

const getMe = catchAsync(async (req, res) => {
  const user = await authService.getProfile(req.user.id);
  res.status(200).json({ user });
});

const updateMe = catchAsync(async (req, res) => {
  const user = await authService.updateProfile(req.user.id, req.body);
  res.status(200).json({ user });
});

module.exports = {
  signup,
  login,
  getMe,
  updateMe
};
