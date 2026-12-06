const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const pool = require('./db');

const productsRoutes = require('./routes/productsRoutes');
const usersRoutes = require('./routes/usersRoutes');
const ordersRoutes = require('./routes/ordersRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
require('dotenv').config();


const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Basic route
app.get('/', (req, res) => {
  res.json({message: 'Welcome to my first API!'});
});

// Products route
app.use('/api/products', productsRoutes);
//Users route
app.use('/api/users', usersRoutes);
//Orders route
app.use('/api/orders', ordersRoutes);

//Analytics route
app.use('/api/analytics', analyticsRoutes);
app.post('/api/products', async (req, res) => {
  const {name, price, stock_quantity, is_active, category_id} = req.body;


  // Basic validation
  if (!name || price === undefined) {
    return res.status(400).json({error: 'Name and price are required'});
  }

  try {
    const query = `
        INSERT INTO products (name, price, stock_quantity, is_active, category_id)
        VALUES ($1, $2, $3, $4, $5) RETURNING *;
    `;
    const values = [name, price, stock_quantity, is_active, category_id || null];

    const result = await pool.query(query, values);

    // Return the newly created product with status 201 (Created)
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error inserting product:', err);
    res.status(500).json({error: 'Internal server error'});
  }
});


async function checkDatabaseConnection() {
  try {
    const result = await pool.query('SELECT NOW() AS current_time');
    console.log('PostgreSQL connected! Server time:', result.rows[0].current_time);
  } catch (err) {
    console.error('Failed to connect to PostgreSQL:', err.message);
  }
}

checkDatabaseConnection();

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});