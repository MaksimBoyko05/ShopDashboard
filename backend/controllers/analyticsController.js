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

async function getProductsProfit(req, res) {
  try {
    const query = `
        SELECT p.id,
               p.name,
               COALESCE(SUM(oi.quantity), 0)                                       AS total_sold_qty,
               COALESCE(SUM(oi.quantity * oi.price_at_moment), 0)                  AS revenue,
               COALESCE(SUM(oi.quantity * (oi.price_at_moment - p.cost_price)), 0) AS profit
        FROM products p
                 LEFT JOIN order_items oi ON oi.product_id = p.id
        GROUP BY p.id, p.name
        ORDER BY profit DESC;`
    const {rows} = await pool.query(query);
    res.status(200).json({
      productsProfit: rows.map(product => ({
        id: product.id,
        name: product.name,
        total_sold_qty: Number(product.total_sold_qty),
        revenue: Number(product.revenue),
        profit: Number(product.profit),
      }))
    });
  } catch (err) {
    console.error('getProductsProfit error:', err);
    res.status(500).json({error: 'Failed to get profits analytics'});
  }
}

module.exports = {
  getOrdersAnalytics,
  getProductsProfit,
};