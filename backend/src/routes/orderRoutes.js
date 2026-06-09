// const express = require("express");
// //const protect = require("../middleware/authMiddleware");
// const { protect } = require("../middleware/authMiddleware");
// const { placeOrder, getMyOrders } = require("../controllers/orderController");

// const router = express.Router();

// router.post("/", protect, placeOrder);
// router.get("/my-orders", protect, getMyOrders);

// module.exports = router;
const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  placeOrder,
  getMyOrders,
  cancelOrder,
} = require("../controllers/orderController");

const router = express.Router();

router.post("/", protect, placeOrder);
router.get("/my-orders", protect, getMyOrders);
router.put("/:id/cancel", protect, cancelOrder);

module.exports = router;