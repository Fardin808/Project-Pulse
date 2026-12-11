import express from "express";
import crypto from "crypto";
import { runAllJobs } from "../services/scheduledJobs.js";

const router = express.Router();

// Vercel Cron sends "Authorization: Bearer <CRON_SECRET>".
// External schedulers must send the same header.
const hasValidSecret = (req) => {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;

  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(req.headers.authorization || "");

  return (
    expected.length === received.length &&
    crypto.timingSafeEqual(expected, received)
  );
};

router.get("/run", async (req, res) => {
  if (!hasValidSecret(req)) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const result = await runAllJobs();
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
