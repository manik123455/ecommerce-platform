const express = require("express");
const transporter = require("../config/mailer");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/test", protect, async (req, res) => {
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: req.user.email,
      subject: "ShopZone Email Test",
      text: "Your ShopZone email configuration is working.",
    });

    res.json({
      message: `Test email sent to ${req.user.email}`,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to send email",
      error: error.message,
    });
  }
});

module.exports = router;
