/**
 * Standardized success response utility
 * @param {object} res Express response object
 * @param {string} message Custom success message
 * @param {object} data Payload to return
 * @param {number} status HTTP Status Code
 */
export const successResponse = (res, message = "Operation successful", data = {}, status = 200) => {
  return res.status(status).json({
    success: true,
    message,
    data
  });
};

/**
 * Standardized error response utility
 * @param {object} res Express response object
 * @param {string} message Custom error message
 * @param {object} error Additional error details or stack trace
 * @param {number} status HTTP Status Code
 */
export const errorResponse = (res, message = "An error occurred", error = {}, status = 500) => {
  return res.status(status).json({
    success: false,
    message,
    error
  });
};
