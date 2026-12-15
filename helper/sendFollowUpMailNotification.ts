
import { escapeHtml } from "@/utils/escapeHtml";
import { sendEmailWithRetry } from "./emailLogic";

export interface FollowUpNotificationData {
  fullname: string;
  address: string;
  postcode: string;
  phone: string;
  email: string;
  source: string;
  isInvited: boolean;
  invitee?: string;
  visitDate: Date | string;
  id: string;
}

export const sendFollowUpMailNotification = async (
  recipient: string,
  firstTimer: FollowUpNotificationData
) => {
  if (!recipient?.trim()) {
    throw new Error("Follow-up notification recipient is missing.");
  }

  const safe = {
    fullname: escapeHtml(firstTimer.fullname),
    address: escapeHtml(firstTimer.address),
    postcode: escapeHtml(firstTimer.postcode),
    phone: escapeHtml(firstTimer.phone),
    email: escapeHtml(firstTimer.email),
    source: escapeHtml(firstTimer.source),
    invitee: escapeHtml(firstTimer.invitee || "N/A"),
    id: escapeHtml(firstTimer.id),
    visitDate: escapeHtml(
      new Date(firstTimer.visitDate).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      })
    ),
  };

  const invitationDetails = firstTimer.isInvited
    ? `
      <tr>
        <td style="padding:12px 0;color:#718096;width:40%;">
          Invited By
        </td>
        <td style="padding:12px 0;color:#263247;font-weight:600;">
          ${safe.invitee}
        </td>
      </tr>
    `
    : `
      <tr>
        <td style="padding:12px 0;color:#718096;width:40%;">
          Invited?
        </td>
        <td style="padding:12px 0;color:#263247;font-weight:600;">
          No
        </td>
      </tr>
    `;

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>New First-Timer Registration</title>
      </head>

      <body style="
        margin:0;
        padding:30px 15px;
        background-color:#f4f6fb;
        font-family:Arial,Helvetica,sans-serif;
        color:#263247;
      ">
        <div style="
          max-width:600px;
          margin:0 auto;
          background-color:#ffffff;
          border-radius:12px;
          overflow:hidden;
          border:1px solid #e8edf5;
        ">

          <!-- Header -->

          <div style="
            background-color:#010156;
            padding:35px 25px;
            text-align:center;
          ">
            <h1 style="
              margin:0;
              color:#ffffff;
              font-size:24px;
              font-weight:700;
            ">
              Global Crossfire Church UK
            </h1>

            <p style="
              margin:10px 0 0;
              color:#dce5ff;
              font-size:13px;
              letter-spacing:1px;
            ">
              LOVE. FAITH. PURPOSE.
            </p>
          </div>

          <!-- Content -->

          <div style="padding:35px 30px;">

            <div style="
              display:inline-block;
              padding:7px 12px;
              background-color:#fff3e8;
              color:#AF3800;
              border-radius:20px;
              font-size:11px;
              font-weight:bold;
              letter-spacing:1px;
              text-transform:uppercase;
            ">
              New Registration
            </div>

            <h2 style="
              margin:20px 0 12px;
              color:#010156;
              font-size:23px;
            ">
              New First-Timer Entry
            </h2>

            <p style="
              font-size:15px;
              line-height:1.8;
              color:#526075;
            ">
              Dear Follow-up Team,
            </p>

            <p style="
              font-size:15px;
              line-height:1.8;
              color:#526075;
            ">
              A new first-timer has been registered through the
              church's First Contact form. Please review the
              information below and follow up accordingly.
            </p>

            <!-- Visitor Details -->

            <div style="
              margin-top:25px;
              padding:20px;
              background-color:#f8f9fc;
              border:1px solid #e8edf5;
              border-radius:10px;
            ">
              <h3 style="
                margin:0 0 12px;
                color:#010156;
                font-size:16px;
              ">
                Visitor Information
              </h3>

              <table style="
                width:100%;
                border-collapse:collapse;
                font-size:14px;
              ">
                <tr>
                  <td style="padding:12px 0;color:#718096;width:40%;">
                    Full Name
                  </td>
                  <td style="padding:12px 0;color:#263247;font-weight:600;">
                    ${safe.fullname}
                  </td>
                </tr>

                <tr>
                  <td style="padding:12px 0;color:#718096;">
                    Email Address
                  </td>
                  <td style="padding:12px 0;color:#263247;font-weight:600;">
                    ${safe.email}
                  </td>
                </tr>

                <tr>
                  <td style="padding:12px 0;color:#718096;">
                    Mobile Number
                  </td>
                  <td style="padding:12px 0;color:#263247;font-weight:600;">
                    ${safe.phone}
                  </td>
                </tr>

                <tr>
                  <td style="padding:12px 0;color:#718096;">
                    Address
                  </td>
                  <td style="padding:12px 0;color:#263247;font-weight:600;">
                    ${safe.address}
                  </td>
                </tr>

                <tr>
                  <td style="padding:12px 0;color:#718096;">
                    Postcode
                  </td>
                  <td style="padding:12px 0;color:#263247;font-weight:600;">
                    ${safe.postcode}
                  </td>
                </tr>

                <tr>
                  <td style="padding:12px 0;color:#718096;">
                    First Contact Date
                  </td>
                  <td style="padding:12px 0;color:#263247;font-weight:600;">
                    ${safe.visitDate}
                  </td>
                </tr>

                <tr>
                  <td style="padding:12px 0;color:#718096;">
                    How They Found Us
                  </td>
                  <td style="padding:12px 0;color:#263247;font-weight:600;">
                    ${safe.source}
                  </td>
                </tr>

                <tr>
                  <td style="padding:12px 0;color:#718096;">
                    Invited?
                  </td>
                  <td style="padding:12px 0;color:#263247;font-weight:600;">
                    ${firstTimer.isInvited ? "Yes" : "No"}
                  </td>
                </tr>

                ${firstTimer.isInvited ? invitationDetails : ""}
              </table>
            </div>

            <div style="
              margin-top:25px;
              padding:16px;
              background-color:#fff8ed;
              border-left:4px solid #AF3800;
              border-radius:5px;
            ">
              <p style="
                margin:0;
                color:#75421e;
                font-size:13px;
                line-height:1.7;
              ">
                <strong>Follow-up reminder:</strong>
                Please ensure this visitor is contacted, welcomed
                and connected with the appropriate church community.
              </p>
            </div>

            <p style="
              margin-top:25px;
              color:#718096;
              font-size:12px;
            ">
              Registration Reference: ${safe.id}
            </p>

            <p style="
              margin-top:30px;
              font-size:14px;
              line-height:1.8;
              color:#526075;
            ">
              With blessings,<br />
              <strong>Church Administration Team</strong><br />
              Global Crossfire Church UK
            </p>

          </div>

          <!-- Footer -->

          <div style="
            padding:18px 25px;
            background-color:#f4f6fb;
            text-align:center;
          ">
            <p style="
              margin:0;
              color:#718096;
              font-size:12px;
              line-height:1.6;
            ">
              This is an automated notification generated by
              the Global Crossfire Church UK First Contact system.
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
    `New First-Timer Registration - ${firstTimer.fullname}`,
    htmlContent
  );
};
