# Sweetbites Patisserie

A responsive cake storefront and private studio dashboard, prepared for Netlify + Supabase + Gmail SMTP/Nodemailer.

## Included

- Responsive public storefront and cart.
- Customer checkout and order creation.
- WhatsApp order message generated from saved order details.
- Private `/studio-control-portal` admin route with Supabase Auth.
- Admin allow-list (`public.admins`) in addition to authentication.
- Product create/edit/archive and image upload to Supabase Storage.
- Order list, search, confirm, cancel and complete actions.
- Server-side Gmail SMTP email notifications through Nodemailer in Netlify Functions.
- Email log table for sent/failed notifications.
- Original supplied design HTML and design-system files in `design-reference/`.

## Stack

- React + Vite
- Supabase Database, Auth and Storage
- Netlify hosting and Netlify Functions
- Gmail SMTP through Nodemailer

## 1. Create Supabase project

Create a project at https://supabase.com. In **Project Settings → API**, copy:
- Project URL
- anon/public key
- service_role key (server-only; never expose this in the browser)

Open **SQL Editor**, paste and run `supabase/schema.sql`.

## 2. Create the first administrator

1. In Supabase **Authentication → Users**, create the administrator user with the intended email and a strong password. Disable public sign-ups in Supabase Auth settings.
2. Copy that user's UUID.
3. In SQL Editor, run this statement with the real UUID:

```sql
insert into public.admins (user_id)
values ('PASTE-AUTH-USER-UUID-HERE');
```

Only users listed in `public.admins` are administrators. Creating an Auth user alone does not grant dashboard access.

Admin URL: `https://YOUR-SITE.netlify.app/studio-control-portal`

The admin route is intentionally not linked from the public site. It is protected by Supabase login and a server-side admin allow-list check. An unlisted user cannot use admin functions even if they know the URL.

## 3. Configure Gmail SMTP

Use a dedicated business Gmail account. Enable 2-Step Verification and create a Google **App Password**. Use the 16-character App Password as `SMTP_PASS`, not the normal Gmail password.

SMTP values:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=yourbusinessgmail@gmail.com
SMTP_PASS=YOUR_GOOGLE_APP_PASSWORD
EMAIL_FROM=Sweetbites Patisserie <yourbusinessgmail@gmail.com>
```

Nodemailer runs only in Netlify Functions. Email acceptance by Gmail is logged; it is not a guarantee that the recipient's mailbox has displayed the message.

## 4. Local development

```bash
npm install
cp .env.example .env
```

Fill `.env` with your Supabase project values and Gmail credentials. Then:

```bash
npm run dev
```

For local Netlify Functions, install Netlify CLI and run:

```bash
npx netlify dev
```

This runs Vite and the Netlify Functions together. Use `npm run dev` for frontend-only styling work; checkout and admin email actions need the functions available.

## 5. Deploy to Netlify

1. Push this project to a private GitHub repository.
2. In Netlify, choose **Add new site → Import an existing project**.
3. Connect the repository.
4. Build command: `npm run build`
5. Publish directory: `dist`
6. Functions directory: `netlify/functions` (also defined in `netlify.toml`).
7. Add the following environment variables in **Site configuration → Environment variables**:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=yourbusinessgmail@gmail.com
SMTP_PASS=YOUR_GOOGLE_APP_PASSWORD
EMAIL_FROM=Sweetbites Patisserie <yourbusinessgmail@gmail.com>
SITE_URL=https://YOUR-SITE.netlify.app
```

8. Trigger a fresh deploy after adding variables.
9. Add your custom domain in Netlify if you have one, update `SITE_URL`, and redeploy.

Do not add the Supabase service role key or Gmail App Password as `VITE_` variables. Variables prefixed with `VITE_` are bundled into public browser assets.

## 6. Store setup

1. Sign in at `/studio-control-portal`.
2. Open **Store settings** and save the WhatsApp number in international digits, e.g. `2348012345678` (no plus sign, spaces or punctuation).
3. Add products and upload product images.
4. Confirm the storefront shows available products.
5. Place a real test order using an email address you control.
6. Confirm the WhatsApp link opens with the full order details.
7. Confirm the order from the admin dashboard and verify the Gmail notification.

## Important implementation notes

- The backend calculates prices from current Supabase product records. Browser-submitted prices are never trusted.
- Order item rows store product-name and price snapshots so future catalogue edits do not rewrite old orders.
- Customers do not create accounts. Order creation is server-side and private order data is not exposed through anonymous Supabase access.
- The WhatsApp action is opened after the order is saved. If the customer does not send the WhatsApp message, the saved order remains in the admin dashboard.
- Admin access requires both a valid Supabase Auth session and a matching row in `public.admins`.
- Email send failures do not roll back a status change. They are recorded in `email_logs`.

## Before launch

- Replace the sample cake photos and sample fallback catalogue with your own licensed product photography and actual catalogue.
- Add your correct WhatsApp number and business email.
- Test Gmail sending limits with expected order volume.
- Configure a custom domain and enforce HTTPS.
- Review privacy policy, customer data retention and applicable local business requirements.
- Consider adding spam protection (e.g. Turnstile) to public order submission before advertising the site.
