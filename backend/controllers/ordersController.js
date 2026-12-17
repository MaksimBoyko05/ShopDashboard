const pool = require('../db');

async function getAllOrders(req, res) {
  try {
    const {type} = req.query;

    if (type !== undefined) {
      if (type !== 'online' && type !== 'offline') {
        return res.status(400).json({error: 'Invalid order type'});
      }

      const {rows} = await pool.query(
        'SELECT * FROM orders WHERE order_type = $1 ORDER BY created_at DESC',
        [type]
      );

      return res.status(200).json(rows);
    }

    const {rows} = await pool.query(
      'SELECT * FROM orders ORDER BY created_at DESC'
    );

    res.status(200).json(rows);
  } catch (err) {
    console.error('getAllOrders error:', err);
    res.status(500).json({error: 'Failed to fetch orders'});
  }
}

async function getOrderById(req, res) {
  try {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({error: 'Invalid order id'});
    }
    const rows = await pool.query('SELECT * FROM orders WHERE id = $1', [orderId]);

    if (rows.length === 0) {
      return res.status(404).json({error: 'Order not found'});
    }
    res.status(200).json({rows});
  } catch (err) {
    console.error('getOrderById error:', err);
    res.status(500).json({error: 'Failed to fetch orders'});
  }
}

async function createOrder(req, res) {

  try {
    const {user_id, total_price, order_type, address} = req.body;
    const userId = Number(user_id);
    const totalPrice = Number(total_price);


    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({error: 'Valid user_id is required'});
    }

    if (!Number.isFinite(totalPrice) || totalPrice <= 0) {
      return res.status(400).json({error: 'total_price must be greater than 0'});
    }

    if (order_type !== 'online' && order_type !== 'offline') {
      return res.status(400).json({error: 'order_type must be online or offline'});
    }
    const {rows} = await pool.query(
      'INSERT INTO orders (user_id, total_price, order_type)  VALUES ($1, $2, $3) RETURNING *',
      [user_id, total_price, order_type]
    )
    const createdOrder = rows[0];

    if (order_type === 'online' && typeof address === 'string' && address.trim() !== '') {
      await pool.query(
        `INSERT INTO deliveries (order_id, address, status)
         VALUES ($1, $2, $3)`,
        [createdOrder.id, address.trim(), 'Збирається']
      );
    }

    res.status(201).json(createdOrder);
  } catch (err) {
    if (err.code === '23503') {
      return res.status(400).json({error: 'Referenced user_id does not exist'});
    }
    console.error('createOrder error:', err);
    res.status(500).json({error: 'Failed to create order'});
  }
}

module.exports = {
  getAllOrders, getOrderById, createOrder,
};