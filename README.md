# English Mapper App
## Start here
The connected edition is a Node.js application. GitHub Pages alone cannot run the server. Never upload this whole project to a publicly served website directory. Only public/ is intended for static delivery. Keep course.json, database files, tests, credentials and learner records private. Use a private source repository.

## Local evaluation
Install Node.js 24 and run the following in the folder containing package.json.
```
npm ci
npm test
npm run demo
```
Open http://127.0.0.1:3111 on the same computer. Sign in as Student, then sign out and choose Teacher. Demo users and results are temporary. Stop the demo before running tests. The standalone preview HTML runs without this server and stores a single fictional learner locally. Never use the preview with actual student records.

## Connected deployment
Use a single Node 24 instance with a persistent writable disk, or build the Dockerfile and mount a persistent volume at /data writable by uid 1000. Expose port 3000 through HTTPS at the root of a dedicated domain. Run npm ci --omit=dev and npm start. Supply configuration via the hosting provider's secret manager. Do not set LOCAL_TEST in production. SMTP delivery is required. The optional Microsoft integration can be left unset. Set TEACHER_EMAIL to the owner’s email before launch. Only this exact account receives teacher access after verification. Register it through Create account before inviting students.

|Setting|Value|
|---|---|
|ORIGIN|Exact HTTPS origin without a trailing slash|
|TEACHER_EMAIL|One exact verified email account that owns the dashboard|
|DB_PATH|Absolute private database path on the persistent volume, e.g. /data/mapper.sqlite|
|TRUST_PROXY|Set to 1 only behind exactly one trusted reverse proxy|
|PORT|Defaults to 3000|

### Optional college Microsoft sign-in
For a college using Microsoft Entra ID, register a single-tenant web app with the college IT team. Set the web redirect URI to ORIGIN followed by /api/auth/back. Enable the authorization code flow. Configure TENANT_ID (tenant GUID), CLIENT_ID, CLIENT_SECRET and TEACHER_OID (the teacher's directory object ID). The account's preferred username must match the approved college email. This optional sign-in route does not restrict normal email registration. A profile is created on first sign-in. The college handles the password on its own page.

### Registration with any email address
All student email providers are accepted. Configure SMTP_URL (authenticated SMTPS connection string) and MAIL_FROM (approved sender). Require TLS and use a dedicated sending account. A six-digit code sent to the supplied mailbox expires after ten minutes. Students create a new password for this app. Do not reuse institutional passwords. If both methods are enabled, an existing account must continue using the same method. The teacher uses Microsoft when it is enabled. Optional NOTIFY_TEACHER=1 sends a dashboard link on the first submission of each assessment. No student answers or names are emailed. Reports are stored on submission and the open teacher dashboard checks for changes every 30 seconds.

### Before enrolment
Test the chosen provider with pilot accounts, including sign-out and access denial. Establish account recovery with IT, back up the database securely, agree on a retention period and restrict access to reports and exported CSVs. Profile names are student-entered. Review them before the final quiz. A certificate verification link reveals its name, level, code and date to whoever has the link. This verifies an app record only. No college endorsement or formal assessment is implied. The teacher can view the latest saved written response per unit, marks, attempts, lesson counts and self-reported speaking. Voice recordings stay on the device. External YouTube players are loaded only on request. A network connection is required for authenticated sessions and submissions. For installation, visit the HTTPS site, then use Install or the browser's Add to Home Screen option. Audio recording requires microphone permission.

## Course
Based on the 2026 Complete Lesson Planning Book prepared for Ms. Amina Qatan, Salalah Vocational College. Weekly maps, companion models and adapted input bank passages are used with new exercises. Level 2 units were cross-checked against English for Vocational Education, first edition 2024. Levels 1 and 3 are based on the combined teaching book. Check institutional content permissions before distribution. The exercises are practice material and do not replace practical safety instruction. Media include 18 synthetic English recordings generated with meSpeak and optional third-party language videos from the original EnglishMap catalogue. Video availability depends on the publisher. The original code licence and notice are included. The original MIT grant does not cover third-party curriculum materials.

|Level|Units|Lessons|
|---|---|---|
|1|Meeting and Greeting, Jobs and Traits, Safety and Precautions, Personal Information, Daily Work Routine|25|
|2|Machines and Tools, Actions in Workshops, Hazards in Workshops, Past Events and Stories, Made in Oman, Instructions|30|
|3|Travel and Culture, Safety First, Environment and Sustainability, Interpreting Data|20|

Placement has 18 questions. A score below 8 suggests Level 1. Scores of 14 or above with at least three correct in the last six suggest Level 3. Other scores suggest Level 2. These are provisional study recommendations, not validated placement thresholds. Students may switch levels. Each lesson ends with a guided check. Unit completion requires a written sample, a speaking self-check and at least 6 of 7 quiz answers correct. The final requires 6 of 8 correct. The threshold is 75% rounded up to whole items. Speaking and writing are not automatically graded. This is designed for independent learning, not for invigilated examinations.
