const db = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/authMiddleware');
const { logActivity } = require('../utils/logger');

exports.register = async (req, res) => {
  const { username, email, password, first_name, last_name, role_id, department } = req.body;

  if (!username || !email || !password || !first_name || !last_name) {
    return res.status(400).json({ error: 'All fields (username, email, password, first_name, last_name) are required.' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email address format.' });
  }

  try {
    const existing = await db.prepare('SELECT id FROM users WHERE username = ? OR email = ?').get(username, email);
    if (existing) {
      return res.status(400).json({ error: 'Username or email address already registered.' });
    }

    const assignedRoleId = role_id || 4; // Viewer
    const hashedPassword = bcrypt.hashSync(password, 10);

    const result = await db.prepare(`
      INSERT INTO users (username, email, password_hash, first_name, last_name, role_id, department)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(username, email, hashedPassword, first_name, last_name, assignedRoleId, department || 'Engineering');

    const newUser = await db.prepare(`
      SELECT u.id, u.username, u.email, u.first_name, u.last_name, u.role_id, r.name as role_name, u.department, u.created_at
      FROM users u
      JOIN roles r ON u.role_id = r.id
      WHERE u.id = ?
    `).get(result.lastInsertRowid);

    await logActivity(newUser.id, 'User Registered', 'Authentication', `New user account created: ${username}`, req);

    res.status(201).json({ message: 'User registered successfully', user: newUser });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Internal server error during registration' });
  }
};

exports.login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  try {
    const user = await db.prepare(`
      SELECT u.id, u.username, u.email, u.password_hash, u.first_name, u.last_name, u.role_id, r.name as role_name, u.department
      FROM users u
      JOIN roles r ON u.role_id = r.id
      WHERE u.username = ? OR u.email = ?
    `).get(username, username);

    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const isMatch = bcrypt.compareSync(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role_name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    await logActivity(user.id, 'User Login', 'Authentication', `User logged in: ${user.username}`, req);

    const { password_hash, ...userWithoutPassword } = user;

    res.json({
      message: 'Login successful',
      token,
      user: userWithoutPassword
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error during login' });
  }
};

exports.getProfile = (req, res) => {
  res.json({ user: req.user });
};

exports.updateProfile = async (req, res) => {
  const { first_name, last_name, department, email } = req.body;
  const userId = req.user.id;

  try {
    await db.prepare(`
      UPDATE users
      SET first_name = ?, last_name = ?, department = ?, email = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(first_name, last_name, department, email, userId);

    await logActivity(userId, 'Profile Updated', 'Authentication', `User profile updated`, req);

    const updatedUser = await db.prepare(`
      SELECT u.id, u.username, u.email, u.first_name, u.last_name, u.role_id, r.name as role_name, u.department
      FROM users u
      JOIN roles r ON u.role_id = r.id
      WHERE u.id = ?
    `).get(userId);

    res.json({ message: 'Profile updated successfully', user: updatedUser });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

exports.changePassword = async (req, res) => {
  const { current_password, new_password } = req.body;
  const userId = req.user.id;

  if (!current_password || !new_password) {
    return res.status(400).json({ error: 'Current password and new password are required' });
  }

  if (new_password.length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters long' });
  }

  try {
    const user = await db.prepare('SELECT password_hash FROM users WHERE id = ?').get(userId);
    const isMatch = bcrypt.compareSync(current_password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    const newHash = bcrypt.hashSync(new_password, 10);
    await db.prepare('UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(newHash, userId);

    await logActivity(userId, 'Password Changed', 'Authentication', `Password successfully changed`, req);

    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ error: 'Failed to change password' });
  }
};

exports.forgotPassword = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email address is required' });
  }

  const user = await db.prepare('SELECT id, username FROM users WHERE email = ?').get(email);
  if (!user) {
    return res.json({ message: 'If that email exists in our system, password reset instructions have been dispatched.' });
  }

  await logActivity(user.id, 'Forgot Password Triggered', 'Authentication', `Password reset requested for email: ${email}`, req);

  res.json({ message: 'Password reset request generated. Please contact system admin or check your email.' });
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await db.prepare(`
      SELECT u.id, u.username, u.email, u.first_name, u.last_name, u.role_id, r.name as role_name, u.department, u.created_at
      FROM users u
      JOIN roles r ON u.role_id = r.id
      ORDER BY u.id ASC
    `).all();

    res.json({ users });
  } catch (err) {
    console.error('Get all users error:', err);
    res.status(500).json({ error: 'Failed to retrieve users' });
  }
};
