# MR LEE · 31/12/2026

Base f78d800, backup/pre-social-1231. Staging feature/community-nav-1231 supersedes the community prototype in #152.

- Student bar on 10 hubs. Hash tabs #feed and #chat, nickname opt-in, invite code, presence opt-in, friend feed, text, reactions, reporting, block, unread messages and a five-word practice challenge. No points awarded.
- Isolated PGlite and Chromium tests. Never use student credentials for QA. Run tools/community/check-social.mjs with @electric-sql/pglite installed outside the release bundle.
- Migration 20261230140000 already applied. Apply sessions and inbox before updating mrlee-social. Firebase verification remains required. Optional MRLEE_SOCIAL_TEST_UIDS restricts access to a pilot. Origin restricted to the official site.
- Audio UI local only pending successful two-device testing. Keep MRLEE_AUDIO_ENABLED off. Video disabled. Do not claim real device or student authentication coverage.
- Outstanding: push and reminder delivery, groups, files, comments, admin delivery reports, expanded challenges, native device signing and verification. No background jobs or paid services enabled here.

## Production e9bdcdf / PR 155

Verified live guest navigation through the three tabs, login link, 204 preflight, 401 missing and malformed Firebase token and 403 unapproved Origin. Account tests remain isolated. mrlee-social v2 deployed. Inbox, pair RPC, table and cleanup trigger exist. The pair RPC preserves session history. Do not reapply earlier migrations.

## Staging feature/push-optin-1231

Branch only. Do not deploy until PushManager enrollment and end-to-end receipt work on real hardware. No live device registrations, test sends or cron jobs. Isolated tests passed for time slots, quiet hours, completed study, unread suppression, duplicate and lease handling, invalid device, consent and worker installation. Headless browser denied push registration. No test Firebase accounts available.

Next checks include foreground, background and locked receipt with an opted-in test account, device revocation, logout and switching accounts, retry behavior, sender limits and mobile OS support. Verify Vault and Edge secrets and pg_net before activating scheduling. Keep all credentials outside the repository. tools/community/activate-push.sql is intentionally excluded from automatic migrations. Native APNs and Windows integration, groups, media, comments, admin reporting and two-way live audio remain outstanding.
