const express = require("express");
const router = express.Router();
const {
  getAllUsers,
  getUserDetails,
  toggleUserStatus,
  deleteUser,
} = require("../controllers/userController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

router.get("/", protect, adminOnly, getAllUsers);
router.get("/:id", protect, adminOnly, getUserDetails);
router.put("/:id/toggle-status", protect, adminOnly, toggleUserStatus);
router.delete("/:id", protect, adminOnly, deleteUser);

module.exports = router;
