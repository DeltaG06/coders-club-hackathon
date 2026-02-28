import admin from 'firebase-admin';
import path from 'path';
import fs from 'fs';

const serviceAccountPath = path.resolve(
    process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './serviceAccountKey.json'
);

if (!fs.existsSync(serviceAccountPath)) {
    console.error(
        `❌  Firebase service account key not found at: ${serviceAccountPath}\n` +
        `    Download it from Firebase Console → Project Settings → Service Accounts\n` +
        `    and save it as backend/serviceAccountKey.json`
    );
    process.exit(1);
}

// eslint-disable-next-line @typescript-eslint/no-var-requires
const serviceAccount = require(serviceAccountPath);

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
    });
    console.log('✅  Firebase Admin SDK initialised');
}

export const db = admin.firestore();
export default admin;
