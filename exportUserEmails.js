const admin = require("firebase-admin");
const prod = require("./prodAccKey.json");
const dev = require("./testAccKey.json");
const assert = require("assert");

// key = dev;
key = prod;
// const dryRun = true;
const dryRun = false;

admin.initializeApp({ credential: admin.credential.cert(key) });
const auth = admin.auth();
const db = admin.firestore();

class ExportUserInformation {
  constructor(email, usertype) {
    this.email = email;
    this.usertype = usertype;
  }
}

async function main() {
  const users = [];
  let pageToken;

  console.log("Retrieve user data.");
  do {
    const result = await auth.listUsers(1000, pageToken);

    for (const user of result.users) {
      // filter out @local.cynteract.com
      if (user.email.endsWith("@local.cynteract.com")) {
        continue;
      }
      const userDocument = await db.collection("User").doc(user.uid).get();
      const usertype = userDocument.exists
        ? userDocument.get("UserType")
        : undefined;

      users.push(new ExportUserInformation(user.email, usertype));
    }

    pageToken = result.pageToken;
  } while (pageToken);

  console.log("Export to file");
  const fs = require("fs");
  fs.writeFileSync("user_emails.json", JSON.stringify(users, null, 2));
  console.log("Export completed.");
}

main().catch(console.error);
