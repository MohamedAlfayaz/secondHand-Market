import admin from "firebase-admin";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (!admin.apps.length) {
  let serviceAccount;

  // ✅ PRODUCTION / CI (preferred)
  if (process.env.FIREBASE_SERVICE_ACCOUNT_B64) {
    serviceAccount = JSON.parse(
      Buffer.from(
        process.env.FIREBASE_SERVICE_ACCOUNT_B64,
        "base64"
      ).toString("utf8")
    );
  }

  // ⚠️ LOCAL DEV ONLY (never committed)
  else {
    const localPath = path.join(__dirname, "serviceAccountKey.json");

    if (!fs.existsSync(localPath)) {
      throw new Error(
        "Missing Firebase credentials. Set FIREBASE_SERVICE_ACCOUNT_B64"
      );
    }

    serviceAccount = JSON.parse(
      fs.readFileSync(localPath, "utf8")
    );
  }

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

export default admin;
