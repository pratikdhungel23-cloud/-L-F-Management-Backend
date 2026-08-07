import express from "express";

import {
  chat,
  analyseItem,
  matchItems,
} from "../controllers/aiController.js";

const router = express.Router();

router.post("/chat", chat);

router.post("/analyse-item", analyseItem);

router.post("/match-items", matchItems);

export default router;