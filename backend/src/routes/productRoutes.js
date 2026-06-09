// const express = require("express");
// const {
//   getAllProducts,
//   getProductById,
// } = require("../controllers/productController");

// const router = express.Router();

// router.get("/", getAllProducts);
// router.get("/:id", getProductById);

// module.exports = router;

const express = require("express");
const {
  getAllProducts,
  getProductById,
  addProduct,
} = require("../controllers/productController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getAllProducts);
router.get("/:id", getProductById);
router.post("/", protect, adminOnly, addProduct);

module.exports = router;