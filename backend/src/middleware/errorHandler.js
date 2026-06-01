import { errorResponse } from "../utils/apiResponse.js";

/**
 * Express Global Error Handling Middleware
 */
export const errorHandler = (err, req, res, next) => {
  // Log critical errors for debugging
  console.error(`[ERROR] ${req.method} ${req.url} - ${err.message || err}`);
  if (err.stack) {
    console.error(err.stack);
  }

  // Deduce status code
  let status = err.status || err.statusCode || 500;
  let message = err.message || "An unexpected error occurred on the server";
  let errors = err.errors || {};

  // Handle Mongoose Validation Error
  if (err.name === "ValidationError") {
    status = 400;
    message = "Database Validation Failed";
    errors = Object.values(err.errors).reduce((acc, curr) => {
      acc[curr.path] = curr.message;
      return acc;
    }, {});
  }

  // Handle Mongoose Cast Error (e.g. invalid ObjectId)
  if (err.name === "CastError") {
    status = 400;
    message = `Invalid format for field '${err.path}'`;
    errors = { [err.path]: `Value '${err.value}' is not a valid identifier` };
  }

  // Handle MongoDB Duplicate Key Error (e.g. email already exists)
  if (err.code === 11000) {
    status = 400;
    const key = Object.keys(err.keyValue)[0];
    message = `Duplicate key error: The value for field '${key}' already exists`;
    errors = { [key]: "This value is already registered" };
  }

  // Handle JWT errors
  if (err.name === "JsonWebTokenError") {
    status = 401;
    message = "Invalid digital signature or authentication token";
  }
  if (err.name === "TokenExpiredError") {
    status = 401;
    message = "Your authentication session has expired. Please login again";
  }

  // In production, we don't expose stack traces for security reasons
  const errorPayload = {
    ...(Object.keys(errors).length > 0 ? { validationErrors: errors } : {}),
    ...(process.env.NODE_ENV === "development" ? { stack: err.stack } : {})
  };

  return errorResponse(res, message, errorPayload, status);
};
