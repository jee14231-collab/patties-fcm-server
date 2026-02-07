const express = require("express");
const admin = require("firebase-admin");

const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const app = express();
app.use(express.json());

// 🔔 Admin ko push bhejne ka API
app.post("/notify-admin", async (req, res) => {
  const { token, title, body } = req.body;

  if (!token) {
    return res.status(400).json({ error: "FCM token required" });
  }

  const message = {
    token,
    notification: {
      title: title || "New Order",
      body: body || "You have received a new order",
    },
    android: {
      priority: "high",
      notification: {
        channelId: "admin_orders",
        sound: "default",
      },
    },
  };

  try {
    const response = await admin.messaging().send(message);
    return res.json({ success: true, response });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(3001, () => {
  console.log("🚀 FCM server running on http://localhost:3001");
});
