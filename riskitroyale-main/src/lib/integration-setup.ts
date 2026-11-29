export const integrationSetup: Record<string, { steps: string[]; docs: string }> = {
  "Telegram Bot API": {
    steps: [
      "Create a bot through @BotFather. Keep its token in a server-side secret store.",
      "Add it to the Riskit Royale channel or group. Grant only the permissions it needs and record the chat ID.",
      "After the adapter and HTTPS endpoint are ready, register a webhook with a separate secret and verify it in a test chat.",
    ],
    docs: "https://core.telegram.org/bots/webhooks",
  },
  "Meta APIs": {
    steps: [
      "Create a Meta developer app for the accounts you manage.",
      "Connect an Instagram professional account with Instagram Login and request content publishing. Connect Facebook Pages separately with a Page access token and publishing permission.",
      "Complete the required permission review for your use case before going live.",
    ],
    docs: "https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/content-publishing/",
  },
  "X API": {
    steps: [
      "Create a project and app in the X Developer Console. Check that the account has write access.",
      "Set the callback to the deployed adapter and authorize the brand account with user OAuth and posting scope.",
      "Test approved content on a test account before connecting the production account.",
    ],
    docs: "https://docs.x.com/x-api/posts/create-post",
  },
  "Discord": {
    steps: [
      "Create an application and bot in the Discord Developer Portal. Keep the bot token server-side.",
      "Install it in your server. Grant access and Send Messages to the channel it will use.",
      "Record the server and channel IDs and test in a private channel.",
    ],
    docs: "https://docs.discord.com/developers/quick-start/getting-started",
  },
  "Reddit API": {
    steps: ["Request API access for the intended use case. Add authorized application credentials after Reddit approves access."],
    docs: "https://support.reddithelp.com/hc/en-us/articles/16160319875092-Reddit-Data-API-Wiki",
  },
  "YouTube Data API": {
    steps: [
      "Enable YouTube Data API v3 in a Google Cloud project and create an OAuth client.",
      "Authorize the channel owner with the upload scope. Use a private test upload and confirm the project's public upload eligibility.",
    ],
    docs: "https://developers.google.com/youtube/v3/docs/videos/insert",
  },
  "TikTok API": {
    steps: [
      "Use the native TikTok composer for this internal workspace.",
      "Evaluate Content Posting API eligibility before building a connector. Direct Post requires approved scopes and audit for public posts.",
    ],
    docs: "https://developers.tiktok.com/doc/content-sharing-guidelines/",
  },
  "Gmail": {
    steps: [
      "Prospect CRM can open your default email composer immediately after approval.",
      "For future in-app Gmail drafts, enable Gmail API in Google Cloud and authorize the business mailbox through OAuth with the appropriate compose scope.",
    ],
    docs: "https://developers.google.com/workspace/gmail/api/auth/scopes",
  },
  "Google Analytics": {
    steps: ["Enable GA4 Data API and record the property ID. Grant read access to the reporting identity."],
    docs: "https://developers.google.com/analytics/devguides/reporting/data/v1/quickstart",
  },
  "Google Search Console": {
    steps: ["Verify your property and enable Search Console API. Authorize an account with read access to the property."],
    docs: "https://developers.google.com/webmaster-tools/v1/searchanalytics",
  },
  "PostHog": {
    steps: ["Record your project ID and region. For dashboard queries, configure a server-only key with reporting read scopes."],
    docs: "https://posthog.com/docs/api/scopes",
  },
  "Riskit Royale game backend": {
    steps: ["Define the server event payload and verified player identifier, then connect gameplay events to a signed, deduplicated intake endpoint."],
    docs: "",
  },
};
