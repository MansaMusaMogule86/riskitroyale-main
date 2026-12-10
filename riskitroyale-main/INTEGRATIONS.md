# Integrations

> **Current status (10 December 2026):** sign-in was removed at the owner's request. The application has no authentication, no server actions and no database connection. Every visitor gets the labelled development fixtures, and edits stay in that visitor's browser. The Supabase migrations, seed and their tests remain in `supabase/` and `tests/integration/` as the schema for a future authenticated build; the removed application code is in git history before this change. Text below that describes sign-in, sessions, roles enforced by the database or server actions describes that earlier design, not the running app.

Supabase is the implemented application adapter for Auth and workspace data. Configure it with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. The browser-safe publishable key relies on RLS and signed-in user permissions. `ROYAL_APP_ORIGIN` identifies the trusted recovery callback origin.

The application registry lists planned providers and their target capabilities. Storing a request has no side effect on a provider. Game telemetry, Telegram, Z.ai, other model providers, OAuth services, webhook processing and workflow automation are pending. Use authorized, restricted credentials and the official provider contract when implementing each adapter. Confirm real availability before marking a provider connected.

Original strategy PDFs should be deposited in a private storage bucket after receipt and reviewed for the Riskit-only import. The active app preserves provisional brief citations until source verification.

## Connection order

Choose the channels already managed by Riskit Royale. Connect and test each provider in a controlled account or channel before enabling approved publishing.

| Need | API and account setup |
| --- | --- |
| Telegram community | Create a bot with BotFather, add it to the owned channel or group with the exact permissions it needs and record the chat ID. Once a public HTTPS adapter exists, register a webhook with Telegram's separate secret token and verify the header on incoming updates. Bots can interact with users who start the bot or with chats where they are present. [Telegram bot introduction](https://core.telegram.org/bots) and [webhooks](https://core.telegram.org/bots/api#setwebhook) |
| Instagram | Create a Meta app and authorize the Instagram professional account with Instagram Login. Use the publishing scope that matches the login method and complete any required access review. [Instagram content publishing](https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/content-publishing/) |
| Facebook Pages | Connect the owned Page through the Meta app with a Page access token and Page posting permissions. [Page feed](https://developers.facebook.com/docs/graph-api/reference/page/feed/) |
| X | Create a developer project and app, confirm write access, register the deployed OAuth callback and authorize the brand account in user context with the required posting scopes. [Create Post](https://docs.x.com/x-api/posts/create-post) |
| Discord | Create a bot application, keep the token server-side, install it in the owned server and grant scoped access to the target channel. [Discord quick start](https://docs.discord.com/developers/quick-start/getting-started) |
| Reddit | Request access for the use case and use Reddit-authorized application credentials only after approval. [Reddit Data API Wiki](https://support.reddithelp.com/hc/en-us/articles/16160319875092-Reddit-Data-API-Wiki) |
| YouTube | Enable YouTube Data API v3 and authorize the channel through OAuth with `youtube.upload`. Check upload and project verification restrictions before going live. [Videos insert](https://developers.google.com/youtube/v3/docs/videos/insert) |
| TikTok | Use the native composer for internal brand operations. Review the Content Posting API eligibility and required audit before pursuing Direct Post. [TikTok sharing guidelines](https://developers.tiktok.com/doc/content-sharing-guidelines/) |
| Email | Use the built-in CRM composer handoff. For future Gmail automation, authorize the business mailbox with OAuth and choose the smallest Gmail scope for the adapter's action. [Gmail scopes](https://developers.google.com/workspace/gmail/api/auth/scopes) |
| Website and search | Enable the GA4 Data API for the property ID and Search Console API for the verified site. Grant each reporting account read access. [GA4 quickstart](https://developers.google.com/analytics/devguides/reporting/data/v1/quickstart) and [Search Console queries](https://developers.google.com/webmaster-tools/v1/searchanalytics) |
| Game activity | Connect the Riskit Royale server to a signed ingestion adapter. Use verified player IDs and unique event IDs to calculate game metrics. |

Royal Intelligence displays provider setup steps under **Settings → Integrations**. The current build stores configuration requests. A live connection also requires a deployed adapter with a tested callback or webhook, server-side OAuth token or bot-secret storage, and an explicit authorized account. Treat channel, property or project IDs as configuration and keep bot tokens, client secrets and refresh tokens in the runtime secret store.

## Prospect outreach

Open **Prospect CRM**, select an existing prospect and choose **Contact prospect**. Enter a public business email or social profile, its HTTPS verification source, the outreach basis and the message. A Founder or Head of Marketing approves the draft. The approved record opens the device's email composer or the public social profile. You send from that account and mark the outcome in the CRM.

The app keeps one outreach record per prospect and rejects duplicate saved destinations in the workspace. Email and profile links are entered by the team. Editing a draft revokes its approval. A do-not-contact status prevents another dashboard handoff, while other contact tools rely on their own suppression lists.
