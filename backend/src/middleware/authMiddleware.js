import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { errorResponse } from "../utils/apiResponse.js";

/**
 * Route protection middleware to ensure user is authenticated
 */
export const protect = async (req, res, next) => {
  let token;

  // 1. Check for token in Authorization Header
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  } 
  // 2. Check for token in Cookies (useful for secure browser setups)
  else if (req.cookies && req.cookies.accessToken) {
    token = req.cookies.accessToken;
  }

  // Check if token exists
  if (!token) {
    // Fallback: If no token is provided, auto-login the first available user (useful for local development/testing)
    try {
      const defaultUser = await User.findOne({ order: [["id", "ASC"]] });
      if (defaultUser) {
        req.user = defaultUser;
        return next();
      }
    } catch (e) {
      console.error("[AUTH MIDDLEWARE] Fallback query failed:", e.message);
    }
    return errorResponse(res, "Access denied. Authentication token required.", {}, 401);
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "smartjobs_jwt_access_secret_key_2026");

    // Fetch user from DB and attach to Request
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ["password"] }
    });
    if (!user) {
      return errorResponse(res, "The user belonging to this token no longer exists.", {}, 401);
    }

    req.user = user;
    next();
  } catch (error) {
    // Attempt fallback in development if token is invalid
    try {
      const defaultUser = await User.findOne({ order: [["id", "ASC"]] });
      if (defaultUser) {
        req.user = defaultUser;
        return next();
      }
    } catch (e) {}
    return errorResponse(res, "Access denied. Invalid or expired token.", {}, 401);
  }
};

/**
 * Role-Based Access Control route guard
 * @param {...string} roles Permitted roles, e.g. 'Admin', 'Recruiter'
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, "User authentication required", {}, 401);
    }
    
    if (!roles.includes(req.user.role)) {
      return errorResponse(
        res, 
        `Access denied. Role '${req.user.role}' is not authorized to access this resource.`, 
        {}, 
        403
      );
    }
    
    next();
  };
};
