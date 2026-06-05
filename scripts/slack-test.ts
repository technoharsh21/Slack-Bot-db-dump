import "dotenv/config";
import { WebClient } from "@slack/web-api";

const client = new WebClient(process.env.SLACK_BOT_TOKEN);

const channelId = "C0B72MYSBJN";

async function main() {
  const response = await client.chat.postMessage({
    channel: channelId,
    text: "✅ Database backup bot is connected successfully!",
  });

  console.log(response);
}

main().catch(console.error);