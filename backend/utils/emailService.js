// back/utils/emailService.js - Modified for console-only mode
import nodemailer from 'nodemailer';

export const sendPasswordResetEmail = async (email, resetUrl, userName, companyName) => {
  console.log('\n📧 ====== PASSWORD RESET LINK ======');
  console.log(`To: ${userName} <${email}>`);
  console.log(`Company: ${companyName}`);
  console.log(`Reset Link: ${resetUrl}`);
  console.log(`Expires: 1 hour from now`);
  console.log('=====================================\n');
  
  return true; // Always return success for console mode
};

export const sendInvitationEmail = async (email, invitationToken, companyName, invitedBy, userId) => {
  const invitationUrl = `http://localhost:5173/invitation/register?token=${invitationToken}`;
  
  console.log('\n📧 ====== INVITATION LINK ======');
  console.log(`To: ${email}`);
  console.log(`Company: ${companyName}`);
  console.log(`Invited by: ${invitedBy}`);
  console.log(`User ID: ${userId}`);
  console.log(`Invitation Link: ${invitationUrl}`);
  console.log(`Expires: 7 days from now`);
  console.log('=====================================\n');
  
  return true;
};

export const sendInvitationFallback = async (email, invitationToken, companyName, invitedBy, userId) => {
  const invitationUrl = `http://localhost:5173/invitation/register?token=${invitationToken}`;
  
  console.log('\n📧 ====== INVITATION LINK (Fallback) ======');
  console.log(`To: ${email}`);
  console.log(`Company: ${companyName}`);
  console.log(`Invited by: ${invitedBy}`);
  console.log(`User ID: ${userId}`);
  console.log(`Invitation Link: ${invitationUrl}`);
  console.log(`Expires: 7 days from now`);
  console.log('=====================================\n');
  
  return true;
};

export const verifyEmailConfig = async () => {
  // Always return false to force console mode
  return false;
};

export const sendTestEmail = async (toEmail) => {
  console.log('\n📧 ====== TEST EMAIL ======');
  console.log(`To: ${toEmail}`);
  console.log(`Subject: Test Email from TaskTracker`);
  console.log(`Message: This is a test email. Email service is in console mode.`);
  console.log('=====================================\n');
  
  return { success: true, mode: 'console' };
};