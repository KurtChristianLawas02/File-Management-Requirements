const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD
  }
});

const sendEmail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html
    });
    console.log(`Email sent to ${to}`);
    return true;
  } catch (error) {
    console.error('Email sending failed:', error);
    return false;
  }
};

const emailTemplates = {
  welcomeUser: (name) => `
    <h2>Welcome to File Management System</h2>
    <p>Hi ${name},</p>
    <p>Your account has been created successfully. You can now login to start uploading your documents.</p>
    <p>Best regards,<br/>File Management System</p>
  `,

  newRequirement: (userName, requirementTitle, deadline) => `
    <h2>New Requirement</h2>
    <p>Hi ${userName},</p>
    <p>A new requirement "<strong>${requirementTitle}</strong>" has been assigned to you.</p>
    <p><strong>Deadline:</strong> ${new Date(deadline).toLocaleDateString()}</p>
    <p>Please log in to view details and upload the required file.</p>
    <p>Best regards,<br/>File Management System</p>
  `,

  fileApproved: (userName, requirementTitle) => `
    <h2>File Approved</h2>
    <p>Hi ${userName},</p>
    <p>Your file for "<strong>${requirementTitle}</strong>" has been <strong style="color: green;">APPROVED</strong>.</p>
    <p>Best regards,<br/>File Management System</p>
  `,

  fileRejected: (userName, requirementTitle, remarks) => `
    <h2>File Rejected</h2>
    <p>Hi ${userName},</p>
    <p>Your file for "<strong>${requirementTitle}</strong>" has been <strong style="color: red;">REJECTED</strong>.</p>
    ${remarks ? `<p><strong>Remarks:</strong> ${remarks}</p>` : ''}
    <p>Please re-upload a corrected file.</p>
    <p>Best regards,<br/>File Management System</p>
  `,

  deadlineReminder: (userName, requirementTitle, deadline) => `
    <h2>Deadline Reminder</h2>
    <p>Hi ${userName},</p>
    <p>This is a reminder that your deadline for "<strong>${requirementTitle}</strong>" is approaching.</p>
    <p><strong>Deadline:</strong> ${new Date(deadline).toLocaleDateString()}</p>
    <p>Please ensure you upload your file before the deadline.</p>
    <p>Best regards,<br/>File Management System</p>
  `
};

module.exports = {
  sendEmail,
  emailTemplates
};
