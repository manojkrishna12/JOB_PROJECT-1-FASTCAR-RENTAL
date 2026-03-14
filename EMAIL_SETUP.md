# Email Configuration Guide for FASTCAR Contact Form

## Setup Instructions

### 1. Gmail App Password Setup

To enable the email functionality, you need to create a Google App Password:

#### Steps:
1. Go to [Google Account](https://myaccount.google.com/)
2. Click on **Security** (left sidebar)
3. Enable **2-Step Verification** if not already done
4. Scroll down and find **App passwords**
5. Select:
   - App: Mail
   - Device: Windows Computer (or your device)
6. Google will generate a **16-character password**
7. Copy this password

### 2. Update .env File

Open `.env` file in the project root and update:

```
ADMIN_EMAIL=agmanojkrishna@gmail.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=agmanojkrishna@gmail.com
SMTP_PASS=xxxx xxxx xxxx xxxx  # Paste your 16-character app password here
```

**Important:** The password has spaces - that's normal! Paste it exactly as Google provides.

### 3. Restart the Server

```bash
npm start
```

## Testing the Email Feature

1. Go to http://localhost:5000/contact.html
2. Fill out the contact form with:
   - Name: Test User
   - Email: your-email@gmail.com
   - Subject: Test Message
   - Message: This is a test

3. Click "Send Message"

You should receive:
- ✅ Confirmation email to your address
- ✅ Admin notification at agmanojkrishna@gmail.com

## What Happens When Someone Submits the Form

### Email to Sender (Customer):
- Confirmation that their message was received
- Reference ID for tracking
- Customer support contact info

### Email to Admin (agmanojkrishna@gmail.com):
- Full message details
- Sender's contact information
- Timestamp of submission

## Troubleshooting

### "Email service not configured"
- Check your .env file SMTP settings
- Verify the app password is correct
- Restart the server after updating .env

### Emails not sending?
- Verify 2-Step Verification is enabled on Google Account
- Check that app password is correct (16 characters with spaces)
- Allow "Less secure app access" if issues persist

### Rate Limiting
- Gmail allows ~300 emails per day from a single app
- If you hit the limit, wait 24 hours

## Email Features Included

✅ Branded HTML emails with logo styling
✅ Professional template for customer confirmation
✅ Admin notification with full message details
✅ Automatic timestamps and reference IDs
✅ Error handling and logging
✅ Support for multiple email services (can be extended)

---

**Note:** Never commit the .env file with real credentials to version control!
