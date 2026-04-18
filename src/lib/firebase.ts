import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

// Connection test as required by instructions
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'system', 'health'));
    console.log('Firebase connection validated.');
  } catch (error) {
    if (error instanceof Error && error.message.includes('permission-denied')) {
      // This is expected if rules are strict
      console.log('Firebase connected (Permission denied as expected for health check).');
    } else if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firebase offline. Please check network/config.');
    }
  }
}

if (typeof window !== 'undefined') {
  testConnection();
}
