import { initializeApp } from "firebase/app";
import { getDatabase, ref, get, set, remove } from "firebase/database";

// --- Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAU5pZlMY3idlxKkQZDD_qDPwk9fESPR_0",
  authDomain: "expense-tracker-6f194.firebaseapp.com",
  databaseURL: "https://my-app-vite-5861d-default-rtdb.firebaseio.com",
  projectId: "expense-tracker-6f194",
  storageBucket: "expense-tracker-6f194.firebasestorage.app",
  messagingSenderId: "1040097972810",
  appId: "1:1040097972810:web:daa915c2d16a108d420cb3",
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const migrateUsers = async () => {
  const snapshot = await get(ref(db, "users"));
  const users = snapshot.val();

  if (!users) {
    console.log("No users found. Nothing to migrate.");
    return;
  }

  for (const pushID in users) {
    const user = users[pushID];

    // Generate a temporary UID based on email
    // Ideally, replace this with the real auth.uid if known
    const uid = user.email.replace(/[.@]/g, "_");

    console.log(`Migrating ${user.email} → UID: ${uid}`);

    // Write to new UID node
    await set(ref(db, `users/${uid}`), {
      ...user,
      migratedFrom: pushID,
    });

    // Delete old push-ID node
    await remove(ref(db, `users/${pushID}`));
  }

  console.log("Migration complete!");
};

migrateUsers().catch((err) => console.error(err));
