import express from "express";
import Message from "../models/Message.js";

const router = express.Router();

router.get("/:chatId", async (req, res) => {
  const msgs = await Message.find({ chatId: req.params.chatId });
  res.json(msgs);
});

router.post("/message", async (req, res) => {
  const msg = await Message.create(req.body);
  res.json(msg);
});

export default router;
