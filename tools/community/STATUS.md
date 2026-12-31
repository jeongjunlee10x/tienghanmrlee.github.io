# MR LEE · 31/12/2026

Base f78d800, backup/pre-social-1231. Staging feature/community-nav-1231 supersedes the community prototype in #152.

- Student bar on 10 hubs. Hash tabs #feed and #chat, nickname opt-in, invite code, presence opt-in, friend feed, text, reactions, reporting, block, unread messages and a five-word practice challenge. No points awarded.
- Isolated PGlite and Chromium tests. Never use student credentials for QA. Run tools/community/check-social.mjs with @electric-sql/pglite installed outside the release bundle.
- Migration 20261230140000 already applied. Apply sessions and inbox before updating mrlee-social. Firebase verification remains required. Optional MRLEE_SOCIAL_TEST_UIDS restricts access to a pilot. Origin restricted to the official site.
- Audio UI local only pending successful two-device testing. Keep MRLEE_AUDIO_ENABLED off. Video disabled. Do not claim real device or student authentication coverage.
- Outstanding: push and reminder delivery, groups, files, comments, admin delivery reports, expanded challenges, native device signing and verification. No background jobs or paid services enabled here.
