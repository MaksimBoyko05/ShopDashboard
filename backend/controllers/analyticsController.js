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

async function getUsersAnalytics(req, res) {
  try {
    const query = `
        SELECT COUNT(*)
        FROM users;`
    const {rows} = await pool.query(query);
    const users = Number(rows[0].count)
    res.status(200).json({users});
  } catch (err) {
    console.error('getUsersAnalytics error:', err);
    res.status(500).json({error: 'Failed to load users analytics'});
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

async function getFinalProfit(req, res) {
  try {
    const query = `
        SELECT COALESCE(SUM(oi.quantity * (oi.price_at_moment - p.cost_price)), 0) AS gross_profit
        FROM products p
                 LEFT JOIN order_items oi ON oi.product_id = p.id
    `
    const {rows} = await pool.query(query);
    const grossProfit = Number(rows[0]?.gross_profit ?? 0);
    const EXPENSE_RATE = 0.15;
    const finalProfit = Math.round(grossProfit * (1 - EXPENSE_RATE) * 100) / 100;
    res.status(200).json({
      finalProfit
    })
  } catch (err) {
    console.error('getFinalProfit error:', err);
    res.status(500).json({error: 'Failed to get profits analytics'});
  }
}

async function getCategoriesSales(req, res) {
  try {
    const query = `
        WITH category_sales AS (SELECT COALESCE(c.id, 0)                                  AS category_id,
                                       COALESCE(c.name, 'Без категорії')                  AS category_name,
                                       COALESCE(SUM(oi.quantity), 0)                      AS units_sold,
                                       COALESCE(SUM(oi.quantity * oi.price_at_moment), 0) AS revenue
                                FROM order_items oi
                                         INNER JOIN products p ON p.id = oi.product_id
                                         LEFT JOIN categories c ON c.id = p.category_id
                                GROUP BY COALESCE(c.id, 0), COALESCE(c.name, 'Без категорії'))
        SELECT category_id AS id,
               category_name,
               units_sold,
               revenue,
               COALESCE(
                       units_sold::numeric / NULLIF(SUM(units_sold) OVER (), 0),
                       0
               )           AS share
        FROM category_sales
        ORDER BY units_sold DESC;`
    const { rows } = await pool.query(query);
    const categories = rows.map((row) => ({
      id: Number(row.id),
      name: row.category_name,
      unitsSold: Number(row.units_sold),
      revenue: Number(row.revenue),
      share: Math.round(Number(row.share) * 10000) / 10000, // частка за кількістю (0..1)
    }));

    const totalUnits = categories.reduce((acc, item) => acc + item.unitsSold, 0);

    res.status(200).json({
      metric: 'units_sold',
      totalUnits,
      categories,
    });
  } catch (err) {
    console.error('getCategoriesSales error:', err);
    res.status(500).json({error: 'Failed to get categories analytics'});
  }
}

module.exports = {
  getOrdersAnalytics,
  getProductsProfit,
  getFinalProfit,
  getUsersAnalytics,
  getCategoriesSales,
};