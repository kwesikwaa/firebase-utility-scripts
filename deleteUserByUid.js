const admin = require("firebase-admin");

const prod = '/prodAccKey.json'
const dev = '/testAccKey.json'

admin.initializeApp({
  credential: admin.credential.cert(require("." + prod)),
});

const auth = admin.auth();
const db = admin.firestore();

async function deleteUserByUid(uid) {
  try {
    await auth.deleteUser(uid);
    console.log(`[${new Date().toISOString()}] Deleted Auth user: ${uid}`);
  } catch (err) {
    if (err.code === "auth/user-not-found") {
      console.log(`[${new Date().toISOString()}] No Auth user found for ${uid}, skipping`);
    } else {
      console.log(`[${new Date().toISOString()}] Error deleting Auth user ${uid}: ${err.message}`);
    }
  }

  for (const collection of ["User", "Player"]) {
    try {
      const docRef = db.collection(collection).doc(uid);
      const snapshot = await docRef.get();
      if (!snapshot.exists) {
        console.log(`[${new Date().toISOString()}] No ${collection} doc found for ${uid}, skipping`);
        continue;
      }
      await docRef.delete();
      console.log(`[${new Date().toISOString()}] Deleted ${collection}/${uid}`);
    } catch (err) {
      console.log(`[${new Date().toISOString()}] Error deleting ${collection}/${uid}: ${err.message}`);
    }
  }
}

//enter a valid uid as string parameter
deleteUserByUid("").catch(console.error);
