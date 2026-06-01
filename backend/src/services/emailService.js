import transporter from "../config/mailer.js";

const smtpFrom = process.env.SMTP_FROM || "noreply@smartjobs.com";

/**
 * Sends a welcome email upon signup
 * @param {string} email User email address
 * @param {string} name User name
 */
export const sendWelcomeEmail = async (email, name) => {
  const mailOptions = {
    from: smtpFrom,
    to: email,
    subject: "Welcome to SmartJobs! 🚀",
    text: `Hi ${name},\n\nWelcome to SmartJobs! We are excited to help you optimize your resume, analyze your ATS score, and recommend the best matching jobs using state-of-the-art AI technology.\n\nUpload your resume in the dashboard to get started today!\n\nBest regards,\nThe SmartJobs Team`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 12px; background-color: #ffffff;">
        <h2 style="color: #03a9f4; text-align: center;">Welcome to SmartJobs! 🚀</h2>
        <p>Hi <strong>${name}</strong>,</p>
        <p>We are thrilled to welcome you to the SmartJobs portal! Our platform is designed to take the guesswork out of job search using state-of-the-art AI engines.</p>
        <div style="background-color: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0; text-align: center;">
          <h3 style="margin-top: 0; color: #333;">What's Next?</h3>
          <p style="margin-bottom: 0;">Upload your PDF or Word resume on the dashboard to trigger an instant <strong>AI Resume Scan</strong> and find your matching ATS score!</p>
        </div>
        <p>If you have any questions or feedback, simply reply to this email.</p>
        <p style="margin-top: 30px;">Best regards,<br/><strong>The SmartJobs Team</strong></p>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[EMAIL] Welcome email sent successfully to ${email}. Message ID: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error(`[EMAIL ERROR] Failed to send welcome email to ${email}:`, error);
    return false;
  }
};

/**
 * Sends an ATS report notification email after resume analysis
 * @param {string} email 
 * @param {string} name 
 * @param {object} atsReport 
 */
export const sendAtsReportEmail = async (email, name, atsReport) => {
  const mailOptions = {
    from: smtpFrom,
    to: email,
    subject: `Your SmartJobs Resume ATS Audit: ${atsReport.atsScore}% Score 📊`,
    text: `Hi ${name},\n\nYour resume has been successfully scanned by the SmartJobs ATS engine!\n\nATS Score: ${atsReport.atsScore}%\nQuality Grade: ${atsReport.quality}\n\nTop Missing Skills: ${atsReport.missingSkills.join(", ")}\n\nSuggestions:\n${atsReport.recommendations.map(r => `- ${r}`).join("\n")}\n\nLog in to your dashboard to view matching job openings.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 12px; background-color: #ffffff;">
        <h2 style="color: #6200ea; text-align: center;">Resume ATS Audit Complete! 📊</h2>
        <p>Hi <strong>${name}</strong>,</p>
        <p>Our resume analyzer has completed scanning your resume. Here is a summary of your ATS compatibility audit:</p>
        
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr style="background-color: #f7f7f7;">
            <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Metric</th>
            <th style="padding: 10px; border: 1px solid #ddd; text-align: center;">Result</th>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #ddd;">ATS Score</td>
            <td style="padding: 10px; border: 1px solid #ddd; text-align: center; font-weight: bold; color: #6200ea; font-size: 1.2em;">${atsReport.atsScore}%</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #ddd;">Quality Grade</td>
            <td style="padding: 10px; border: 1px solid #ddd; text-align: center; font-weight: bold;">${atsReport.quality}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #ddd;">Keyword Match</td>
            <td style="padding: 10px; border: 1px solid #ddd; text-align: center;">${atsReport.keywordMatch}%</td>
          </tr>
        </table>

        <div style="background-color: #fff9c4; border-left: 4px solid #fbc02d; padding: 15px; border-radius: 4px; margin: 20px 0;">
          <h4 style="margin: 0 0 5px 0; color: #f57f17;">Suggested Industry Skills to Add:</h4>
          <p style="margin: 0; font-size: 0.9em;">${atsReport.missingSkills.join(" · ") || "None! Your technical skills match perfectly."}</p>
        </div>

        <h4 style="color: #333;">Improvement Recommendations:</h4>
        <ul style="padding-left: 20px; font-size: 0.95em;">
          ${atsReport.recommendations.map(r => `<li style="margin-bottom: 8px;">${r}</li>`).join("")}
        </ul>

        <p style="margin-top: 30px; text-align: center;">
          <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/dashboard" style="background-color: #6200ea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">View Matched Jobs</a>
        </p>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[EMAIL] ATS Report email sent successfully to ${email}. Message ID: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error(`[EMAIL ERROR] Failed to send ATS Report email to ${email}:`, error);
    return false;
  }
};

/**
 * Sends a notification email when an application status updates
 * @param {string} email 
 * @param {string} name 
 * @param {string} jobTitle 
 * @param {string} companyName 
 * @param {string} newStatus 
 */
export const sendApplicationUpdateEmail = async (email, name, jobTitle, companyName, newStatus) => {
  const mailOptions = {
    from: smtpFrom,
    to: email,
    subject: `Application Update: ${jobTitle} at ${companyName} 💼`,
    text: `Hi ${name},\n\nWe wanted to let you know that the status of your application for ${jobTitle} at ${companyName} has been updated to: ${newStatus}.\n\nLog in to your SmartJobs portal to track your progress and coordinate any interview details.\n\nBest regards,\nThe SmartJobs Team`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 12px; background-color: #ffffff;">
        <h2 style="color: #009688; text-align: center;">Application Update! 💼</h2>
        <p>Hi <strong>${name}</strong>,</p>
        <p>Your application status has been reviewed and updated by the recruitment team at <strong>${companyName}</strong>:</p>
        
        <div style="background-color: #e0f2f1; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
          <p style="margin: 0; font-size: 0.9em; text-transform: uppercase; letter-spacing: 1px; color: #00796b;">Job Position</p>
          <h3 style="margin: 5px 0 15px 0; color: #333;">${jobTitle} at ${companyName}</h3>
          <p style="margin: 0; font-size: 0.9em; text-transform: uppercase; letter-spacing: 1px; color: #00796b;">Current Status</p>
          <h2 style="margin: 5px 0 0 0; color: #004d40; font-weight: bold;">${newStatus}</h2>
        </div>

        <p>Log in to your SmartJobs portal to view full hiring details and manage your applications.</p>
        <p style="margin-top: 30px;">Best regards,<br/><strong>The SmartJobs Team</strong></p>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[EMAIL] Application update email sent successfully to ${email}. Message ID: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error(`[EMAIL ERROR] Failed to send application update email to ${email}:`, error);
    return false;
  }
};
