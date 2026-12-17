const express = require('express');
const router = express.Router();

const {getOrdersAnalytics, getProductsProfit} = require("../controllers/analyticsController");

router.get('/', getOrdersAnalytics);
router.get('/products-profit', getProductsProfit);
module.exports = router;

