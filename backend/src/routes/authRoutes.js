import express from "express";
import { register, login, getProfile, refreshToken, logout } from "../controllers/authController.js";
import { registerValidator, loginValidator } from "../validators/authValidator.js";
import { validateFields } from "../middleware/validatorMiddleware.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Registration Endpoint
router.post("/register", registerValidator, validateFields, register);

// Login Endpoint
router.post("/login", loginValidator, validateFields, login);

// Get Profile Endpoint (Protected)
router.get("/profile", protect, getProfile);

// Refresh Access Token Endpoint
router.post("/refresh-token", refreshToken);

// Logout Endpoint
router.post("/logout", logout);

export default router;
