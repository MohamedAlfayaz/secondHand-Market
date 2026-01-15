import express from "express";
import admin from "../../firebaseAdmin.js";

const router = express.Router();

router.post("/google", async (req, res) => {
  try {
    const { token } = req.body;

    const decoded = await admin.auth().verifyIdToken(token);

    res.json({
      user: {
        firebaseUid: decoded.uid,
        name: decoded.name,
        email: decoded.email,
        image: decoded.picture,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(401).json({ error: "Invalid token" });
  }
});

export default router;
