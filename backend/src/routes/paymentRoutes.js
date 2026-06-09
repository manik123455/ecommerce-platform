// const express = require("express");
// const { protect } = require("../middleware/authMiddleware");
// const {
//   sendCardOtp,
//   verifyCardOtp,
// } = require("../controllers/paymentController");

// const router = express.Router();

// router.post("/card/send-otp", protect, sendCardOtp);
// router.post("/card/verify-otp", protect, verifyCardOtp);

// module.exports = router;
const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  initiateCardPayment,
  getPaymentAttempt,
  verifyCardPayment,
} = require("../controllers/paymentController");

const router = express.Router();

router.post("/card/initiate", protect, initiateCardPayment);
router.get("/attempts/:id", protect, getPaymentAttempt);
router.post("/card/verify", protect, verifyCardPayment);

module.exports = router;