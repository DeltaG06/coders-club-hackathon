const admin = require('./src/config/firebase').default;

async function test() {
    const token = await admin.auth().createCustomToken('test-uid');
    console.log('Got custom token');

    // Exchange custom token for ID token
    const resAuth = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=${process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyDnxbQRo4U8-ux2KRNvc23WBMpu3mn51PI"}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, returnSecureToken: true })
    });
    const authData = await resAuth.json();
    const idToken = authData.idToken;
    console.log('Got ID token:', idToken.substring(0, 15) + '...');

    console.log('Testing complaint with image URL...');
    const res = await fetch('http://localhost:5009/api/complaints', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + idToken
        },
        body: JSON.stringify({
            description: 'The road has a big pothole near the station',
            location: 'Station',
            imageUrl: 'https://res.cloudinary.com/dcq5vtew8/image/upload/v1740742566/apnashehar/complaints/test.jpg'
        })
    });
    console.log('Status:', res.status);
    console.log('Response:', await res.text());
}
test().catch(console.error);
