import express from "express";
import { createClient, getAllClients, getSingleClient, updateClient } from "../controller/clientController.js";
import { verifyToken, authorizeRole } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", verifyToken, authorizeRole("ADMIN"), createClient);
router.get("/", verifyToken, authorizeRole("ADMIN"), getAllClients);
router.get("/:id", verifyToken, authorizeRole("ADMIN"), getSingleClient);
router.put("/:id", verifyToken, authorizeRole("ADMIN"), updateClient);

export default router;

