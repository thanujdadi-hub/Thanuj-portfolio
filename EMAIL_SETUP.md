# Enable the Resume Email Button

The PDF is already included at `public/resume.pdf`. The existing Resume button still scrolls to the email field. After this one-time setup, a visitor can enter an email address and receive the PDF as an attachment.

## 1. Create the Gmail sender

1. Sign in to the Gmail account that should send the resume.
2. Open [Google Apps Script](https://script.google.com/) and create a blank project.
3. Copy all of `google-apps-script/Code.gs` into the editor and save.
4. Open **Project Settings -> Script Properties -> Add script property**.
   - Property: `WEBHOOK_SECRET`
   - Value: create a long random secret (at least 32 characters).
5. Select `authorizeMailer` in the function dropdown and click **Run**. Review and approve the Gmail permission request.
6. Click **Deploy -> New deployment -> Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
7. Deploy and copy the Web App URL ending in `/exec`.

## 2. Configure Cloudflare Pages

In **Cloudflare Pages -> your portfolio project -> Settings -> Variables and Secrets**, add these variables for the Production environment:

| Variable | Value |
|---|---|
| `SHEETS_WEBHOOK_URL` | The Apps Script Web App URL ending in `/exec` |
| `WEBHOOK_SECRET` | The exact same secret saved in Apps Script Script Properties |
| `SITE_ORIGIN` | Your public portfolio origin, with no trailing slash |

Redeploy the portfolio after saving the variables. Keep the `functions/` folder at the same project level as `package.json`.

## 3. Test it

1. Open the deployed portfolio.
2. Click **Resume**.
3. Enter an email address you can check and press **Send Resume**.
4. The recipient should receive `Dadi_Thanuj_Kumar_Resume.pdf` as an attachment. Check Spam/Promotions if it does not appear in the inbox.

The mail is sent from the Gmail account that authorized the Apps Script. The email form does not ask for or store a Gmail password. Requests are protected with the shared secret, server-side email validation, and request throttling.

## When updating the resume

Replace `public/resume.pdf` with the new PDF and redeploy. The email sender automatically attaches the current `/resume.pdf`; no Apps Script change is required.

**Deployment note:** Gmail/Apps Script sending quotas apply. The form cannot send mail until both the Apps Script deployment and Cloudflare environment variables are configured.
