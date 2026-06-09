const pool = require("../config/db");

const placeOrder = async (req, res) => {
  const client = await pool.connect();

  try {
    const userId = req.user.id;
    const { address_id, payment_method } = req.body;

    if (!address_id) {
      return res.status(400).json({
        message: "Address id is required",
      });
    }

    await client.query("BEGIN");

    const cartResult = await client.query(
      `
      SELECT
        ci.product_id,
        ci.quantity,
        p.price,
        p.discount_price,
        p.stock
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = $1
      `,
      [userId]
    );

    if (cartResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({
        message: "Cart is empty",
      });
    }

    let totalAmount = 0;

    for (const item of cartResult.rows) {
      if (item.stock < item.quantity) {
        await client.query("ROLLBACK");
        return res.status(400).json({
          message: `Product ${item.product_id} does not have enough stock`,
        });
      }

      const finalPrice = item.discount_price || item.price;
      totalAmount += Number(finalPrice) * item.quantity;
    }

    const orderResult = await client.query(
      `
      INSERT INTO orders (user_id, address_id, total_amount, status)
      VALUES ($1, $2, $3, 'pending')
      RETURNING *
      `,
      [userId, address_id, totalAmount]
    );

    const order = orderResult.rows[0];

    for (const item of cartResult.rows) {
      const finalPrice = item.discount_price || item.price;

      await client.query(
        `
        INSERT INTO order_items (order_id, product_id, quantity, price)
        VALUES ($1, $2, $3, $4)
        `,
        [order.id, item.product_id, item.quantity, finalPrice]
      );

      await client.query(
        `
        UPDATE products
        SET stock = stock - $1
        WHERE id = $2
        `,
        [item.quantity, item.product_id]
      );
    }

    await client.query(
      `
      INSERT INTO payments (order_id, payment_method, payment_status)
      VALUES ($1, $2, 'pending')
      `,
      [order.id, payment_method || "COD"]
    );

    await client.query("DELETE FROM cart_items WHERE user_id = $1", [userId]);

    await client.query("COMMIT");

    res.status(201).json({
      message: "Order placed successfully",
      order,
    });
  } catch (error) {
    await client.query("ROLLBACK");

    res.status(500).json({
      message: "Failed to place order",
      error: error.message,
    });
  } finally {
    client.release();
  }
};

const getMyOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    // const result = await pool.query(
    //   `
    //   SELECT
    //     o.id AS order_id,
    //     o.total_amount,
    //     o.status,
    //     o.created_at,
    //     json_agg(
    //       json_build_object(
    //         'product_id', p.id,
    //         'name', p.name,
    //         'quantity', oi.quantity,
    //         'price', oi.price
    //       )
    //     ) AS items
    //   FROM orders o
    //   JOIN order_items oi ON o.id = oi.order_id
    //   JOIN products p ON oi.product_id = p.id
    //   WHERE o.user_id = $1
    //   GROUP BY o.id
    //   ORDER BY o.created_at DESC
    //   `,
    //   [userId]
    // );
    const result = await pool.query(
  `
  SELECT
    o.id AS order_id,
    o.total_amount,
    o.status,
    o.created_at,
    pay.payment_method,
    pay.payment_status,
    json_agg(
      json_build_object(
        'product_id', p.id,
        'name', p.name,
        'quantity', oi.quantity,
        'price', oi.price
      )
    ) AS items
  FROM orders o
  JOIN order_items oi ON o.id = oi.order_id
  JOIN products p ON oi.product_id = p.id
  LEFT JOIN payments pay ON o.id = pay.order_id
  WHERE o.user_id = $1
  GROUP BY o.id, pay.payment_method, pay.payment_status
  ORDER BY o.created_at DESC
  `,
  [userId]
);

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch orders",
      error: error.message,
    });
  }
};
const cancelOrder = async (req, res) => {
  const client = await pool.connect();

  try {
    const userId = req.user.id;
    const { id } = req.params;

    await client.query("BEGIN");

    const orderResult = await client.query(
      `
      SELECT *
      FROM orders
      WHERE id = $1 AND user_id = $2
      `,
      [id, userId]
    );

    if (orderResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        message: "Order not found",
      });
    }

    const order = orderResult.rows[0];

    if (order.status === "cancelled") {
      await client.query("ROLLBACK");
      return res.status(400).json({
        message: "Order is already cancelled",
      });
    }

    if (order.status !== "pending") {
      await client.query("ROLLBACK");
      return res.status(400).json({
        message: "Only pending orders can be cancelled",
      });
    }

    const itemsResult = await client.query(
      `
      SELECT product_id, quantity
      FROM order_items
      WHERE order_id = $1
      `,
      [id]
    );

    for (const item of itemsResult.rows) {
      await client.query(
        `
        UPDATE products
        SET stock = stock + $1
        WHERE id = $2
        `,
        [item.quantity, item.product_id]
      );
    }

    await client.query(
      `
      UPDATE orders
      SET status = 'cancelled'
      WHERE id = $1
      `,
      [id]
    );

    await client.query(
      `
      UPDATE payments
      SET payment_status = 'cancelled'
      WHERE order_id = $1
      `,
      [id]
    );

    await client.query("COMMIT");

    res.json({
      message: "Order cancelled successfully",
    });
  } catch (error) {
    await client.query("ROLLBACK");

    res.status(500).json({
      message: "Failed to cancel order",
      error: error.message,
    });
  } finally {
    client.release();
  }
};

module.exports = {
  placeOrder,
  getMyOrders,
  cancelOrder,
};