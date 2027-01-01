# MR LEE · 31/12/2026

Base f78d800, backup/pre-social-1231. Staging feature/community-nav-1231 supersedes the community prototype in #152.

- Student bar on 10 hubs. Hash tabs #feed and #chat, nickname opt-in, invite code, presence opt-in, friend feed, text, reactions, reporting, block, unread messages and a five-word practice challenge. No points awarded.
- Isolated PGlite and Chromium tests. Never use student credentials for QA. Run tools/community/check-social.mjs with @electric-sql/pglite installed outside the release bundle.
- Migration 20261230140000 already applied. Apply sessions and inbox before updating mrlee-social. Firebase verification remains required. Optional MRLEE_SOCIAL_TEST_UIDS restricts access to a pilot. Origin restricted to the official site.
- Audio UI local only pending successful two-device testing. Keep MRLEE_AUDIO_ENABLED off. Video disabled. Do not claim real device or student authentication coverage.
- Outstanding: push and reminder delivery, groups, files, comments, admin delivery reports, expanded challenges, native device signing and verification. No background jobs or paid services enabled here.

## 02/01/2027 · Background refresh

- One scheduled read after the prior response. Cancel the in-flight background read on foreground operations, page hide or network loss. An old response must not replace a newer conversation.
- PGlite tests cover private messages, owner checks, requests, cancellation and duplicate prevention. Chromium with isolated identities covers delayed background read (6 seconds), one send, accepts, chat, public posts, likes, comments, notifications and deletion. Tested 320, 360, 390, 768 and 1366 px.
- No production student writes. Voice remains gated pending real devices on different networks. Check PR for feature/v120-community-refresh. Restore af1922c if needed.
