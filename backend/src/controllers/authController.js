import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { successResponse, errorResponse } from "../utils/apiResponse.js";
import { sendWelcomeEmail } from "../services/emailService.js";

// Helper to generate access tokens (valid for 15 minutes)
const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || "smartjobs_jwt_access_secret_key_2026",
    { expiresIn: "15m" }
  );
};

// Helper to generate refresh tokens (valid for 7 days)
const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user.id },
    process.env.JWT_REFRESH_SECRET || "smartjobs_jwt_refresh_secret_key_2026",
    { expiresIn: "7d" }
  );
};

/**
 * Register a new user
 */
export const register = async (req, res, next) => {
  const { name, email, password, role } = req.body;

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return errorResponse(res, "A user with this email address is already registered.", {}, 400);
    }

    // Create user (hooks hash the password)
    const newUser = await User.create({
      name,
      email,
      password,
      role: role || "User",
    });

    // Generate JWT Tokens
    const accessToken = generateAccessToken(newUser);
    const refreshToken = generateRefreshToken(newUser);

    // Send Welcome Email asynchronously
    sendWelcomeEmail(newUser.email, newUser.name);

    // Set Refresh Token in secure, HTTP-only cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    // Convert doc to object and clean password
    const userPayload = newUser.toObject();
    delete userPayload.password;

    return successResponse(res, "Registration successful", {
      user: userPayload,
      accessToken
    }, 211);
  } catch (error) {
    next(error);
  }
};

/**
 * Authenticate existing user & return tokens
 */
export const login = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    // Find user by email
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return errorResponse(res, "Invalid email or password", {}, 401);
    }

    // Match password using model instance method
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return errorResponse(res, "Invalid email or password", {}, 401);
    }

    // Generate JWT Tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Set Refresh Token in cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    const userPayload = user.toObject();
    delete userPayload.password;

    return successResponse(res, "Login successful", {
      user: userPayload,
      accessToken
    }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve authenticated user profile info
 */
export const getProfile = async (req, res) => {
  return successResponse(res, "Profile retrieved successfully", {
    user: req.user
  }, 200);
};

/**
 * Refresh JWT Access Token using a valid Refresh Token
 */
export const refreshToken = async (req, res, next) => {
  let rToken = req.cookies?.refreshToken;

  // Fallback to post body if cookie is not present
  if (!rToken && req.body.refreshToken) {
    rToken = req.body.refreshToken;
  }

  if (!rToken) {
    return errorResponse(res, "Session expired. Refresh token is required.", {}, 401);
  }

  try {
    const decoded = jwt.verify(rToken, process.env.JWT_REFRESH_SECRET || "smartjobs_jwt_refresh_secret_key_2026");
    
    const user = await User.findByPk(decoded.id);
    if (!user) {
      return errorResponse(res, "User no longer exists.", {}, 401);
    }

    const accessToken = generateAccessToken(user);
    
    return successResponse(res, "Access token refreshed successfully", {
      accessToken
    }, 200);
  } catch (error) {
    return errorResponse(res, "Access denied. Invalid or expired refresh token.", {}, 401);
  }
};

/**
 * Log out user & invalidate refresh cookie
 */
export const logout = async (req, res) => {
  res.clearCookie("refreshToken");
  return successResponse(res, "Logout successful", {}, 200);
};
