const express = require('express');
const router = express.Router();

const {getOrdersAnalytics} = require("../controllers/analyticsController");

router.get('/', getOrdersAnalytics);

module.exports = router;

