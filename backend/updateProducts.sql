SELECT
    p.id,
    p.name,
    COALESCE(SUM(oi.quantity), 0) AS total_sold_qty,
    COALESCE(SUM(oi.quantity * oi.price_at_moment), 0) AS revenue,
    COALESCE(SUM(oi.quantity * (oi.price_at_moment - p.cost_price)), 0) AS profit
FROM products p
         LEFT JOIN order_items oi ON oi.product_id = p.id
GROUP BY p.id, p.name
ORDER BY profit DESC;