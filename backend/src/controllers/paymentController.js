// const bcrypt = require("bcryptjs");
// const pool = require("../config/db");

// const sendCardOtp = async (req, res) => {
//   try {
//     const userId = req.user.id;
//     const { order_id, card_number, expiry, cvv } = req.body;

//     if (!order_id || !card_number || !expiry || !cvv) {
//       return res.status(400).json({
//         message: "Order id, card number, expiry, and CVV are required",
//       });
//     }

//     const cleanCardNumber = String(card_number).replace(/\s/g, "");

//     if (!/^\d{16}$/.test(cleanCardNumber)) {
//       return res.status(400).json({
//         message: "Card number must be 16 digits",
//       });
//     }

//     if (!/^\d{3}$/.test(String(cvv))) {
//       return res.status(400).json({
//         message: "CVV must be 3 digits",
//       });
//     }

//     const orderResult = await pool.query(
//       `
//       SELECT o.id
//       FROM orders o
//       JOIN payments p ON o.id = p.order_id
//       WHERE o.id = $1
//         AND o.user_id = $2
//         AND p.payment_method = 'CARD'
//       `,
//       [order_id, userId]
//     );

//     if (orderResult.rows.length === 0) {
//       return res.status(404).json({
//         message: "Card payment order not found",
//       });
//     }

//     const otp = Math.floor(100000 + Math.random() * 900000).toString();
//     const otpHash = await bcrypt.hash(otp, 10);
//     const cardLast4 = cleanCardNumber.slice(-4);

//     await pool.query(
//       `
//       UPDATE payments
//       SET card_last4 = $1,
//           otp_hash = $2,
//           otp_expires_at = NOW() + INTERVAL '5 minutes',
//           payment_status = 'otp_sent'
//       WHERE order_id = $3
//       `,
//       [cardLast4, otpHash, order_id]
//     );

//     res.json({
//       message: "OTP sent successfully",
//       demo_otp: otp
//     });
//   } catch (error) {
//     res.status(500).json({
//       message: "Failed to send OTP",
//       error: error.message,
//     });
//   }
// };

// const verifyCardOtp = async (req, res) => {
//   try {
//     const userId = req.user.id;
//     const { order_id, otp } = req.body;

//     if (!order_id || !otp) {
//       return res.status(400).json({
//         message: "Order id and OTP are required",
//       });
//     }

//     const result = await pool.query(
//       `
//       SELECT p.*
//       FROM payments p
//       JOIN orders o ON p.order_id = o.id
//       WHERE p.order_id = $1
//         AND o.user_id = $2
//       `,
//       [order_id, userId]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({
//         message: "Payment not found",
//       });
//     }

//     const payment = result.rows[0];

//     if (!payment.otp_hash || !payment.otp_expires_at) {
//       return res.status(400).json({
//         message: "OTP not requested",
//       });
//     }

//     if (new Date(payment.otp_expires_at) < new Date()) {
//       return res.status(400).json({
//         message: "OTP expired",
//       });
//     }

//     const isOtpValid = await bcrypt.compare(String(otp), payment.otp_hash);

//     if (!isOtpValid) {
//       return res.status(400).json({
//         message: "Invalid OTP",
//       });
//     }

//     await pool.query(
//       `
//       UPDATE payments
//       SET payment_status = 'paid',
//           transaction_id = $1,
//           paid_at = NOW(),
//           otp_hash = NULL,
//           otp_expires_at = NULL
//       WHERE order_id = $2
//       `,
//       [`TXN-${Date.now()}`, order_id]
//     );

//     await pool.query(
//       `
//       UPDATE orders
//       SET status = 'confirmed'
//       WHERE id = $1
//       `,
//       [order_id]
//     );

//     res.json({
//       message: "Payment successful",
//     });
//   } catch (error) {
//     res.status(500).json({
//       message: "OTP verification failed",
//       error: error.message,
//     });
//   }
// };

// module.exports = {
//   sendCardOtp,
//   verifyCardOtp,
// };
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const pool = require("../config/db");
const transporter = require("../config/mailer");

const initiateCardPayment = async (req, res) => {
  try {
    const userId = req.user.id;
    const userEmail = req.user.email;
    const { address_id, card_number, expiry, cvv } = req.body;

    if (!address_id || !card_number || !expiry || !cvv) {
      return res.status(400).json({
        message: "Address and card details are required",
      });
    }

    const cleanCardNumber = String(card_number).replace(/\s/g, "");

    if (!/^\d{16}$/.test(cleanCardNumber)) {
      return res.status(400).json({
        message: "Card number must contain 16 digits",
      });
    }

    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
      return res.status(400).json({
        message: "Expiry must use MM/YY format",
      });
    }

    if (!/^\d{3,4}$/.test(String(cvv))) {
      return res.status(400).json({
        message: "Invalid CVV",
      });
    }

    const addressResult = await pool.query(
      "SELECT id FROM addresses WHERE id = $1 AND user_id = $2",
      [address_id, userId]
    );

    if (addressResult.rows.length === 0) {
      return res.status(404).json({
        message: "Address not found",
      });
    }

    const cartResult = await pool.query(
      `
      SELECT
        ci.product_id,
        ci.quantity,
        p.name,
        p.price,
        p.discount_price,
        p.stock
      FROM cart_items ci
      JOIN products p ON p.id = ci.product_id
      WHERE ci.user_id = $1
      `,
      [userId]
    );

    if (cartResult.rows.length === 0) {
      return res.status(400).json({
        message: "Cart is empty",
      });
    }

    let totalAmount = 0;

    const cartSnapshot = cartResult.rows.map((item) => {
      if (item.quantity > item.stock) {
        throw new Error(`${item.name} does not have enough stock`);
      }

      const finalPrice = Number(item.discount_price || item.price);
      totalAmount += finalPrice * item.quantity;

      return {
        product_id: item.product_id,
        name: item.name,
        quantity: item.quantity,
        price: finalPrice,
      };
    });

    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, 10);

    const attemptResult = await pool.query(
      `
      INSERT INTO payment_attempts
      (
        user_id,
        address_id,
        payment_method,
        total_amount,
        cart_snapshot,
        card_last4,
        otp_hash,
        otp_expires_at,
        status
      )
      VALUES ($1, $2, 'CARD', $3, $4, $5, $6, NOW() + INTERVAL '10 minutes', 'otp_sent')
      RETURNING id, total_amount, otp_expires_at, status
      `,
      [
        userId,
        address_id,
        totalAmount,
        JSON.stringify(cartSnapshot),
        cleanCardNumber.slice(-4),
        otpHash,
      ]
    );

    const attempt = attemptResult.rows[0];

    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: userEmail,
        subject: "ShopZone payment verification OTP",
        html: `
          <h2>ShopZone Payment Verification</h2>
          <p>Your OTP is:</p>
          <h1>${otp}</h1>
          <p>This OTP expires in 10 minutes.</p>
          <p>Payment amount: ₹${totalAmount.toFixed(2)}</p>
          <p>Do not share this OTP with anyone.</p>
        `,
      });
    } catch (emailError) {
      await pool.query("DELETE FROM payment_attempts WHERE id = $1", [
        attempt.id,
      ]);

      throw emailError;
    }

    res.status(201).json({
      message: `OTP sent to ${userEmail}`,
      attempt_id: attempt.id,
      expires_at: attempt.otp_expires_at,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Failed to initiate payment",
    });
  }
};

const getPaymentAttempt = async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT id, total_amount, card_last4, status, otp_expires_at
      FROM payment_attempts
      WHERE id = $1 AND user_id = $2
      `,
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Payment attempt not found" });
    }

    const attempt = result.rows[0];

    if (
      attempt.status === "otp_sent" &&
      new Date(attempt.otp_expires_at) <= new Date()
    ) {
      await pool.query(
        "UPDATE payment_attempts SET status = 'expired' WHERE id = $1",
        [attempt.id]
      );

      attempt.status = "expired";
    }

    res.json(attempt);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch payment attempt" });
  }
};

const verifyCardPayment = async (req, res) => {
  const client = await pool.connect();

  try {
    const userId = req.user.id;
    const { attempt_id, otp } = req.body;

    await client.query("BEGIN");

    const attemptResult = await client.query(
      `
      SELECT *
      FROM payment_attempts
      WHERE id = $1 AND user_id = $2
      FOR UPDATE
      `,
      [attempt_id, userId]
    );

    if (attemptResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Payment attempt not found" });
    }

    const attempt = attemptResult.rows[0];

    if (attempt.status !== "otp_sent") {
      await client.query("ROLLBACK");
      return res.status(400).json({
        message: `Payment attempt is ${attempt.status}`,
      });
    }

    if (new Date(attempt.otp_expires_at) <= new Date()) {
      await client.query(
        "UPDATE payment_attempts SET status = 'expired' WHERE id = $1",
        [attempt.id]
      );

      await client.query("COMMIT");

      return res.status(400).json({
        message: "OTP expired. Order was not placed.",
      });
    }

    if (attempt.otp_attempts >= 5) {
      await client.query(
        "UPDATE payment_attempts SET status = 'failed' WHERE id = $1",
        [attempt.id]
      );

      await client.query("COMMIT");

      return res.status(400).json({
        message: "Maximum OTP attempts exceeded",
      });
    }

    const validOtp = await bcrypt.compare(String(otp), attempt.otp_hash);

    if (!validOtp) {
      await client.query(
        `
        UPDATE payment_attempts
        SET otp_attempts = otp_attempts + 1
        WHERE id = $1
        `,
        [attempt.id]
      );

      await client.query("COMMIT");

      return res.status(400).json({ message: "Invalid OTP" });
    }

    const items = attempt.cart_snapshot;

    for (const item of items) {
      const productResult = await client.query(
        "SELECT stock FROM products WHERE id = $1 FOR UPDATE",
        [item.product_id]
      );

      if (
        productResult.rows.length === 0 ||
        productResult.rows[0].stock < item.quantity
      ) {
        await client.query("ROLLBACK");
        return res.status(400).json({
          message: `${item.name} no longer has enough stock`,
        });
      }
    }

    const orderResult = await client.query(
      `
      INSERT INTO orders (user_id, address_id, total_amount, status)
      VALUES ($1, $2, $3, 'confirmed')
      RETURNING *
      `,
      [userId, attempt.address_id, attempt.total_amount]
    );

    const order = orderResult.rows[0];

    for (const item of items) {
      await client.query(
        `
        INSERT INTO order_items (order_id, product_id, quantity, price)
        VALUES ($1, $2, $3, $4)
        `,
        [order.id, item.product_id, item.quantity, item.price]
      );

      await client.query(
        "UPDATE products SET stock = stock - $1 WHERE id = $2",
        [item.quantity, item.product_id]
      );
    }

    await client.query(
      `
      INSERT INTO payments
      (
        order_id,
        payment_method,
        payment_status,
        transaction_id,
        card_last4,
        paid_at
      )
      VALUES ($1, 'CARD', 'paid', $2, $3, NOW())
      `,
      [order.id, `TXN-${Date.now()}`, attempt.card_last4]
    );

    await client.query("DELETE FROM cart_items WHERE user_id = $1", [userId]);

    await client.query(
      `
      UPDATE payment_attempts
      SET status = 'verified',
          completed_at = NOW(),
          otp_hash = NULL
      WHERE id = $1
      `,
      [attempt.id]
    );

    await client.query("COMMIT");

    res.json({
      message: "Payment successful and order placed",
      order,
    });
  } catch (error) {
    await client.query("ROLLBACK");

    res.status(500).json({
      message: "Payment verification failed",
      error: error.message,
    });
  } finally {
    client.release();
  }
};

module.exports = {
  initiateCardPayment,
  getPaymentAttempt,
  verifyCardPayment,
};