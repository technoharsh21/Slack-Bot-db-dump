import "dotenv/config";
import { WebClient } from "@slack/web-api";
import fs from "node:fs";
import path from "node:path";

const client = new WebClient(process.env.SLACK_BOT_TOKEN);

const channelId = "C0B72MYSBJN";

async function main() {
  const backupsDir = path.join(process.cwd(), "backups");

  const files = fs
    .readdirSync(backupsDir)
    .filter((file) => file.endsWith(".sql.gz"))
    .sort();

  if (files.length === 0) {
    throw new Error("No backup files found");
  }

  const latestBackup = files[files.length - 1];

  const filePath = path.join(backupsDir, latestBackup);

  console.log("Uploading:", latestBackup);

  await client.files.uploadV2({
    channel_id: channelId,
    file: fs.createReadStream(filePath),
    filename: latestBackup,
    title: latestBackup,
    initial_comment: "📦 Latest PostgreSQL backup",
  });

  console.log("Upload completed");
}

main().catch(console.error);