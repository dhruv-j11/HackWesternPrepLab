import sgMail from '@sendgrid/mail';

export class EmailService {
  private fromEmail = process.env.SENDGRID_FROM_EMAIL || 'preplab.hackwestern@gmail.com'; // Note: without 's'
  private initialized = false;

  constructor() {
    this.initializeSendGrid();
  }

  private initializeSendGrid() {
    const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY;
    
    if (!SENDGRID_API_KEY || SENDGRID_API_KEY === 'your_sendgrid_key' || SENDGRID_API_KEY.includes('your_')) {
      console.warn('⚠️  SENDGRID_API_KEY not set or using placeholder. Email features will not work.');
      return;
    }

    if (!SENDGRID_API_KEY.startsWith('SG.')) {
      console.warn(`⚠️  SENDGRID_API_KEY does not start with "SG." (got: ${SENDGRID_API_KEY.substring(0, 10)}...). Email may not work.`);
    }

    try {
      sgMail.setApiKey(SENDGRID_API_KEY);
      this.initialized = true;
      console.log('✅ SendGrid initialized successfully');
      console.log(`📧 From email: ${this.fromEmail}`);
      console.log(`   ⚠️  Make sure this email is verified in SendGrid dashboard!`);
    } catch (error) {
      console.error('❌ Failed to initialize SendGrid:', error);
    }
  }

  async sendInterviewReport(
    toEmail: string,
    userName: string,
    jobTitle: string,
    score: number,
    report: string
  ) {
    const msg = {
      to: toEmail,
      from: this.fromEmail,
      subject: `Your PrepLab Interview Report - ${jobTitle}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
            .header { background-color: #000000; color: #ffffff; padding: 30px; text-align: center; }
            .content { padding: 40px; }
            .score-box { 
              background-color: #f8f9fa; 
              border-radius: 10px; 
              padding: 20px; 
              text-align: center; 
              margin: 20px 0;
            }
            .score { 
              font-size: 48px; 
              font-weight: bold; 
              color: ${score >= 80 ? '#28a745' : score >= 60 ? '#ffc107' : '#dc3545'};
            }
            .report { 
              line-height: 1.8; 
              color: #333333; 
              margin-top: 30px;
              white-space: pre-wrap;
            }
            .footer { 
              background-color: #f8f9fa; 
              padding: 20px; 
              text-align: center; 
              font-size: 14px; 
              color: #666666;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>PrepLab Interview Report</h1>
            </div>
            <div class="content">
              <h2>Hello ${userName},</h2>
              <p>Thank you for completing your practice interview for the <strong>${jobTitle}</strong> position.</p>
              
              <div class="score-box">
                <p>Your Overall Score</p>
                <div class="score">${score}/100</div>
              </div>
              
              <div class="report">
                <h3>Detailed Performance Analysis</h3>
                ${report}
              </div>
              
              <p style="margin-top: 40px;">Keep practicing and improving your interview skills with PrepLab!</p>
            </div>
            <div class="footer">
              <p>© 2024 PrepLab - AI Interview Practice Platform</p>
              <p>This is an automated email, please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        PrepLab Interview Report
        
        Hello ${userName},
        
        Your practice interview score for ${jobTitle}: ${score}/100
        
        Detailed Report:
        ${report}
        
        Keep practicing with PrepLab!
      `
    };

    if (!this.initialized) {
      console.error('❌ SendGrid not initialized. Cannot send email.');
      return false;
    }

    try {
      await sgMail.send(msg);
      console.log('✅ Email sent successfully');
      return true;
    } catch (error: any) {
      console.error('❌ Error sending email:', error.message);
      if (error.response?.body?.errors) {
        console.error('SendGrid errors:', error.response.body.errors);
      }
      return false;
    }
  }

  async sendEmail(
    toEmail: string,
    subject: string,
    htmlContent: string,
    textContent?: string
  ) {
    const msg = {
      to: toEmail,
      from: this.fromEmail,
      subject: subject,
      html: htmlContent,
      text: textContent || htmlContent.replace(/<[^>]*>/g, '')
    };

    if (!this.initialized) {
      console.error('❌ SendGrid not initialized. Cannot send email.');
      return false;
    }

    try {
      await sgMail.send(msg);
      console.log('✅ Email sent successfully');
      return true;
    } catch (error: any) {
      console.error('❌ Error sending email:', error.message);
      if (error.response?.body?.errors) {
        console.error('SendGrid errors:', error.response.body.errors);
      }
      return false;
    }
  }
}

export default new EmailService();
