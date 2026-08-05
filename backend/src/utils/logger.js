const db = require('../config/database');

async function logActivity(userId, action, module, details, req = null) {
  try {
    const ipAddress = req ? (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1') : 'System';
    await db.prepare(`
      INSERT INTO activity_logs (user_id, action, module, details, ip_address)
      VALUES (?, ?, ?, ?, ?)
    `).run(userId || null, action, module, details || null, ipAddress);
  } catch (err) {
    console.error('Failed to log activity:', err);
  }
}

async function createNotification(userId, title, message, type = 'info') {
  try {
    await db.prepare(`
      INSERT INTO notifications (user_id, title, message, type)
      VALUES (?, ?, ?, ?)
    `).run(userId, title, message, type);
  } catch (err) {
    console.error('Failed to create notification:', err);
  }
}

module.exports = { logActivity, createNotification };
