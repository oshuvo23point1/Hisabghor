const admin = require('firebase-admin');

function getAdminApp() {
  if (admin.apps.length) return admin.app();
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error('FIREBASE_SERVICE_ACCOUNT env variable is missing');
  const serviceAccount = JSON.parse(raw);
  if (serviceAccount.private_key) {
    serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n');
  }
  return admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const { title, body, tokens } = req.body || {};
    if (!title || !Array.isArray(tokens) || tokens.length === 0) {
      return res.status(400).json({ error: 'Missing title or tokens' });
    }
    const cleanTokens = Array.from(new Set(tokens.filter(t => typeof t === 'string' && t.length > 20))).slice(0, 50);
    if (!cleanTokens.length) {
      return res.status(200).json({ sent: 0, invalidTokens: [] });
    }

    const app = getAdminApp();
    const response = await app.messaging().sendEachForMulticast({
      tokens: cleanTokens,
      notification: {
        title: String(title).slice(0, 120),
        body: String(body || '').slice(0, 240)
      },
      webpush: {
        headers: { Urgency: 'high' },
        notification: {
          icon: '/icon-192.png',
          badge: '/icon-192.png',
          vibrate: [200, 80, 200]
        },
        fcmOptions: { link: '/' }
      }
    });

    const invalidTokens = [];
    response.responses.forEach((r, idx) => {
      if (!r.success && r.error) {
        const code = r.error.code || '';
        if (code.includes('registration-token-not-registered') || code.includes('invalid-registration-token')) {
          invalidTokens.push(cleanTokens[idx]);
        }
      }
    });

    return res.status(200).json({
      sent: response.successCount,
      failed: response.failureCount,
      invalidTokens
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Push send failed' });
  }
};
