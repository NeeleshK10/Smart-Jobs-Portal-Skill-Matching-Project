import { validationResult } from "express-validator";
import { errorResponse } from "../utils/apiResponse.js";

/**
 * Middleware to intercept express-validation results and halt request if failed
 */
export const validateFields = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().reduce((acc, curr) => {
      acc[curr.path] = curr.msg;
      return acc;
    }, {});

    return errorResponse(res, "Input validation failed. Please check the submitted fields.", {
      validationErrors: formattedErrors
    }, 400);
  }
  next();
};
