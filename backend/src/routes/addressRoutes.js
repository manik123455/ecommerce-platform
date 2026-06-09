const express = require("express");
//const protect = require("../middleware/authMiddleware");
const { protect } = require("../middleware/authMiddleware");
const {
  getMyAddresses,
  addAddress,
  deleteAddress,
} = require("../controllers/addressController");

const router = express.Router();

router.get("/", protect, getMyAddresses);
router.post("/", protect, addAddress);
router.delete("/:id", protect, deleteAddress);

module.exports = router;