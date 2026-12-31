# Setup
1. **Supabase:** create a project and run `supabase/schema.sql` in the SQL Editor. In Authentication, turn off new sign-ups, add your user, then run:
   `insert into admins select id from auth.users where email='YOU@EXAMPLE.COM';`
2. **WhatsApp:** in Meta for Developers, add WhatsApp to a business app, register a sending number and create a permanent system-user token. Create two Utility templates in language `en`:
   - `booking_alert`: New booking {{1}}. Name: {{2}}. Phone: {{3}}. Service: {{4}}. When: {{5}}. Where: {{6}}. Note: {{7}}.
   - `booking_received`: Hello {{1}}, we received your booking request {{2}} for {{3}}. We will confirm it soon.
3. **Secrets** (Supabase > Edge Functions > Secrets): `WA_TOKEN`, `WA_PHONE_ID`, `WA_API_VERSION` (the version shown in Meta's API Setup, such as vNN.0), `PHOTOGRAPHER_PHONE` (digits with country code), `SITE_ORIGIN` (such as https://name.github.io, no path).
4. **Function:** `npx supabase login`, then `npx supabase link --project-ref REF`, then `npx supabase functions deploy create-booking --no-verify-jwt`
5. **Config:** put the project URL and **publishable** key in `config.js`. Edit contact details in the `SITE` block of `index.html`.
6. **Deploy:** push this folder to GitHub, then Settings > Pages > Deploy from a branch > main / root. Check GitHub's commercial-use limits, or connect the repo to Cloudflare Pages instead.
7. **Replace pictures:** swap files in `assets/`, keeping the names.

# Test before launch
Submit a booking, check both WhatsApp messages, sign in at `/admin.html`, change a status and edit a package.
The public form limits each phone number to 3 requests an hour; add a CAPTCHA such as Turnstile if you get spam.
