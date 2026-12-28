const express = require('express');
const router = express.Router();

const {
  getOrdersAnalytics,
  getProductsProfit,
  getFinalProfit,
  getUsersAnalytics,
  getCategoriesSales
} = require("../controllers/analyticsController");

router.get('/', getOrdersAnalytics);
router.get('/products-profit', getProductsProfit);
router.get('/final-profit', getFinalProfit);
router.get('/users-analytics', getUsersAnalytics);
router.get('/categories-sellers', getCategoriesSales);
module.exports = router;

