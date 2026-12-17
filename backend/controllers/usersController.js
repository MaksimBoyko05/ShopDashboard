const pool = require('../db');

async function getAllUsers(req, res) {
  try {
    const {rows} = await pool.query('SELECT * FROM users ORDER BY id ASC');
    res.status(200).json({rows});
  } catch (err) {
    console.error('getAllUsers error:', err);
    res.status(500).json({error: 'Failed to fetch users'});
  }
}

async function getUserById(req, res) {
  try {
    const userId = Number(req.params.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({error: 'Invalid user id'});
    }
    const rows = await pool.query('SELECT * FROM users WHERE id = $1', [userId]);

    if (rows.length === 0) {
      return res.status(404).json({error: 'User not found'});
    }
    res.status(200).json({rows});
  } catch (err) {
    console.error('getUserById error:', err);
    res.status(500).json({error: 'Failed to fetch users'});
  }
}

module.exports = {
  getAllUsers,
  getUserById,
};