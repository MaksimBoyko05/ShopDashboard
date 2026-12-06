const pool = require('../db');

async function getOrdersAnalytics(req, res) {
  try {
    const query = `
        SELECT COUNT(*)                                       AS total_orders,
               COUNT(*) FILTER (WHERE order_type = 'online')  AS online_orders,
               COUNT(*) FILTER (WHERE order_type = 'offline') AS offline_orders,
               COALESCE(SUM(total_price), 0)                  AS total_price
        FROM orders;
    `
    const {rows} = await pool.query(query);
    const summary = rows[0];
    res.status(200).json({
      totalOrders: Number(summary.total_orders),
      totalPrice: Number(summary.total_price),
      onlineOrders: Number(summary.online_orders),
      offlineOrders: Number(summary.offline_orders),
    });
  } catch (err) {
    console.error('getOrdersAnalytics error:', err);
    res.status(500).json({error: 'Failed to load orders analytics'});
  }
}


module.exports = {
  getOrdersAnalytics,
};