
import { escapeHtml } from "@/utils/escapeHtml";
import { sendEmailWithRetry } from "./emailLogic";

export const sendOnboardingMail = async (
  recipient: string,
  loginUrl: string
) => {
  const safeRecipient = escapeHtml(recipient);

  // Validate the login URL before placing it in the email.
  const parsedUrl = new URL(loginUrl);

  if (!["https:", "http:"].includes(parsedUrl.protocol)) {
    throw new Error("Invalid onboarding login URL.");
  }

  const safeLoginUrl = escapeHtml(parsedUrl.toString());

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Welcome to Global Crossfire Church UK</title>
      </head>

      <body style="
        margin: 0;
        padding: 30px 15px;
        background-color: #f4f6fb;
        font-family: Arial, Helvetica, sans-serif;
        color: #263247;
      ">
        <div style="
          max-width: 600px;
          margin: 0 auto;
          background-color: #ffffff;
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid #e8edf5;
        ">

          <div style="
            background-color: #010156;
            padding: 35px 25px;
            text-align: center;
          ">
            <h1 style="
              margin: 0;
              color: #ffffff;
              font-size: 25px;
              font-weight: 700;
            ">
              Global Crossfire Church UK
            </h1>

            <p style="
              margin: 10px 0 0;
              color: #dce5ff;
              font-size: 14px;
              letter-spacing: 1px;
            ">
              LOVE. FAITH. PURPOSE.
            </p>
          </div>

          <div style="padding: 35px 30px;">

            <h2 style="
              margin: 0 0 20px;
              color: #010156;
              font-size: 23px;
            ">
              Welcome to the team!
            </h2>

            <p style="font-size: 15px; line-height: 1.8;">
              Dear Administrator,
            </p>

            <p style="font-size: 15px; line-height: 1.8;">
              Grace and peace to you!
            </p>

            <p style="font-size: 15px; line-height: 1.8;">
              We are delighted to welcome you to the administrative team
              of <strong>Global Crossfire Church UK</strong>.
            </p>

            <p style="font-size: 15px; line-height: 1.8;">
              Thank you for being willing to serve and contribute to the
              work God is doing through our church. We believe that every
              opportunity to serve is an opportunity to make a meaningful
              difference in the lives of others.
            </p>

            <p style="font-size: 15px; line-height: 1.8;">
              Your administrator account has been created. You can access
              the church administration portal using the button below.
            </p>

            <div style="text-align: center; margin: 35px 0;">
              <a
                href="${safeLoginUrl}"
                target="_blank"
                rel="noopener noreferrer"
                style="
                  display: inline-block;
                  padding: 15px 32px;
                  background-color: #010156;
                  color: #ffffff;
                  text-decoration: none;
                  font-size: 15px;
                  font-weight: bold;
                  border-radius: 6px;
                "
              >
                Access Admin Portal
              </a>
            </div>

            <p style="font-size: 14px; line-height: 1.8;">
              For security, please keep your login credentials private
              and never share your password with anyone.
            </p>

            <p style="font-size: 14px; line-height: 1.8;">
              If you have any difficulty accessing the portal, please
              contact the church administration team for assistance.
            </p>

            <p style="
              margin-top: 30px;
              font-size: 15px;
              line-height: 1.8;
            ">
              We look forward to serving together in faith, love, and purpose.
            </p>

            <p style="font-size: 15px; line-height: 1.8;">
              With blessings,<br />
              <strong>Church Administration Team</strong><br />
              Global Crossfire Church UK
            </p>
          </div>

          <div style="
            padding: 18px 25px;
            background-color: #f4f6fb;
            text-align: center;
          ">
            <p style="
              margin: 0;
              color: #718096;
              font-size: 12px;
              line-height: 1.6;
            ">
              This email was sent because an administrator account was
              created for you.
              <br />
              © ${new Date().getFullYear()} Global Crossfire Church UK.
              All rights reserved.
            </p>
          </div>

        </div>
      </body>
    </html>
  `;

  await sendEmailWithRetry(
    recipient,
    "Welcome to the Global Crossfire Church UK Admin Team",
    htmlContent
  );
};
