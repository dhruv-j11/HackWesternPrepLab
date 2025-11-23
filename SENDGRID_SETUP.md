# SendGrid Email Setup

## Current From Email
`preplab.hackwestern@gmail.com`

## Important: Verify Your Email in SendGrid

To fix the "from address does not match a verified Sender Identity" error:

### Option 1: Verify Single Sender (Easiest)
1. Go to [SendGrid Dashboard](https://app.sendgrid.com/)
2. Navigate to **Settings** → **Sender Authentication**
3. Click **Verify a Single Sender**
4. Enter `preplab.hackwestern@gmail.com`
5. Fill in all required fields (Name, Company, Address, etc.)
6. Click **Create**
7. Check your email inbox and click the verification link

### Option 2: Update .env File
Make sure your `server/.env` file has:
```
SENDGRID_FROM_EMAIL=preplab.hackwestern@gmail.com
SENDGRID_API_KEY=your_actual_sendgrid_api_key
```

### Option 3: Use Domain Authentication (Recommended for Production)
If you own a domain, authenticate the entire domain:
1. Go to **Settings** → **Sender Authentication**
2. Click **Authenticate Your Domain**
3. Follow the DNS setup instructions

## After Verification
Once the email is verified, SendGrid will allow you to send emails from that address. The app will automatically use `preplab.hackwestern@gmail.com` as the sender.

## Testing
After verification, try sending a report from the PrepLab app. The email should send successfully!

