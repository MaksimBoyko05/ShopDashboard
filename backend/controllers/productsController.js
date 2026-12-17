const pool = require('../db');

async function getAllProducts(req, res) {
  try {
    const {rows} = await pool.query('SELECT * FROM products ORDER BY id ASC');
    res.status(200).json({rows});
  } catch (err) {
    console.error('getAllProducts error:', err);
    res.status(500).json({error: 'Failed to fetch products'});
  }
}

async function getProductById(req, res) {
  try {
    const productId = Number(req.params.id);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({error: 'Invalid product id'});
    }
    const rows = await pool.query('SELECT * FROM products WHERE id = $1', [productId]);

    if (rows.length === 0) {
      return res.status(404).json({error: 'Product not found'});
    }
    res.status(200).json({rows});
  } catch (err) {
    console.error('getProductById error:', err);
    res.status(500).json({error: 'Failed to fetch products'});
  }
}

module.exports = {
  getAllProducts,
  getProductById,
};