import Notification from "../models/Notification.js";
import { successResponse, errorResponse } from "../utils/apiResponse.js";

/**
 * Get all notifications for the logged in user
 */
export const getNotifications = async (req, res, next) => {
  const userId = req.user._id;

  try {
    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(50); // limit to last 50 alerts for speed

    return successResponse(res, "Notifications retrieved successfully", { notifications }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Mark a specific notification as read
 */
export const markAsRead = async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user._id;

  try {
    const notification = await Notification.findOne({ _id: id, userId });
    if (!notification) {
      return errorResponse(res, "Notification not found", {}, 404);
    }

    notification.read = true;
    await notification.save();

    return successResponse(res, "Notification marked as read successfully", { notification }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Mark all notifications as read for the logged in user
 */
export const markAllAsRead = async (req, res, next) => {
  const userId = req.user._id;

  try {
    await Notification.updateMany({ userId, read: false }, { read: true });
    return successResponse(res, "All notifications marked as read successfully", {}, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a notification
 */
export const deleteNotification = async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user._id;

  try {
    const notification = await Notification.findOne({ _id: id, userId });
    if (!notification) {
      return errorResponse(res, "Notification not found", {}, 404);
    }

    await notification.deleteOne();
    return successResponse(res, "Notification deleted successfully", {}, 200);
  } catch (error) {
    next(error);
  }
};
