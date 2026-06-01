let ioInstance = null;

/**
 * Save global Socket.io IO instance
 * @param {object} io Socket.io server instance
 */
export const setIoInstance = (io) => {
  ioInstance = io;
  console.log("[SOCKET SERVICE] Socket.IO instance saved successfully");
};

/**
 * Get active Socket.io instance
 * @returns {object} IO instance
 */
export const getIoInstance = () => ioInstance;

/**
 * Emits real-time notification to a specific user's private room
 * @param {string} userId User ID to notify
 * @param {object} notification Notification model payload
 */
export const sendRealtimeNotification = (userId, notification) => {
  if (!ioInstance) {
    console.warn("[SOCKET SERVICE] Cannot send notification. Socket.IO instance is not initialized.");
    return false;
  }
  
  const room = userId.toString();
  ioInstance.to(room).emit("notification", {
    id: notification._id,
    title: notification.title,
    message: notification.message,
    type: notification.type,
    read: notification.read,
    createdAt: notification.createdAt
  });
  
  console.log(`[SOCKET SERVICE] Real-time notification emitted to user room: ${room}`);
  return true;
};

/**
 * Emits job application status updates in real-time
 * @param {string} userId User ID
 * @param {object} application Application payload
 */
export const sendApplicationStatusUpdate = (userId, application) => {
  if (!ioInstance) return false;
  
  const room = userId.toString();
  ioInstance.to(room).emit("application_status_update", {
    applicationId: application._id,
    jobTitle: application.jobId?.title || "Job Application",
    status: application.status,
    appliedAt: application.appliedAt
  });
  
  console.log(`[SOCKET SERVICE] Application status update emitted to user room: ${room}`);
  return true;
};

/**
 * Emits live dashboard metrics changes
 * @param {string} userId User ID
 * @param {object} stats Updated stats counts
 */
export const sendDashboardStatsUpdate = (userId, stats) => {
  if (!ioInstance) return false;
  
  const room = userId.toString();
  ioInstance.to(room).emit("dashboard_stats_update", stats);
  console.log(`[SOCKET SERVICE] Dashboard stats update emitted to user room: ${room}`);
  return true;
};
