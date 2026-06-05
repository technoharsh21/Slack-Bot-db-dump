import "dotenv/config";
import { execSync } from "node:child_process";
import { WebClient } from "@slack/web-api";
import fs from "node:fs";
import path from "node:path";

const containerName = "budget-control-postgres-qa";

const slackClient = new WebClient(
  process.env.SLACK_BOT_TOKEN
);

const channelId = process.env.SLACK_CHANNEL_ID!;

async function main() {

  const timestamp = new Date()
    .toISOString()
    .replace(/[:.]/g, "-");

  const backupFileName =
    `backup-${timestamp}.sql.gz`;

  console.log("Creating database dump...");

  execSync(
    `docker exec ${containerName} sh -c "pg_dump -U postgres budget_control > /backup.sql"`,
    { stdio: "inherit" }
  );

  console.log("Compressing dump...");

  execSync(
    `docker exec ${containerName} gzip -f /backup.sql`,
    { stdio: "inherit" }
  );

  console.log("Copying backup to host...");

  execSync(
    `docker cp ${containerName}:/backup.sql.gz ./backups/${backupFileName}`,
    { stdio: "inherit" }
  );

  console.log("Uploading to Slack...");

  const filePath = path.join(
    process.cwd(),
    "backups",
    backupFileName
  );

  await slackClient.files.uploadV2({
    channel_id: channelId,
    file: fs.createReadStream(filePath),
    filename: backupFileName,
    title: backupFileName,
    initial_comment:
      "📦 PostgreSQL backup generated successfully",
  });

  console.log("Uploaded successfully!");

  console.log("Cleaning container...");

  execSync(
    `docker exec ${containerName} rm -f /backup.sql.gz`,
    { stdio: "inherit" }
  );

  console.log("Backup process completed!");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});