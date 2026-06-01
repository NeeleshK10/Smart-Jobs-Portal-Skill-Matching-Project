import { body } from "express-validator";

/**
 * Validation constraints for user registration
 */
export const registerValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters long"),
    
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email address"),
    
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),
    
  body("role")
    .optional()
    .isIn(["User", "Recruiter", "Admin"])
    .withMessage("Invalid user role. Allowed roles are: User, Recruiter, Admin")
];

/**
 * Validation constraints for user login
 */
export const loginValidator = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email address"),
    
  body("password")
    .notEmpty()
    .withMessage("Password is required")
];
