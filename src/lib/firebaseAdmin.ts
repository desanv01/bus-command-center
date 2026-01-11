import admin from "firebase-admin";

function getPrivateKey() {
  const k = process.env.FIREBASE_ADMIN_PRIVATE_KEY || "";
  return k.replace(/\\n/g, "\n");
}

export function getAdmin() {
  if (admin.apps.length) return admin.app();

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID!,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL!,
      privateKey: getPrivateKey()
    })
  });

  return admin.app();
}
