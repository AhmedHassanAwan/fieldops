import express from "express";
import { createUser, getSingleUser, getAllUsers } from "../controller/userController.js";
import { verifyToken, authorizeRole } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", verifyToken, authorizeRole("ADMIN"), createUser);
router.get("/", verifyToken, authorizeRole("ADMIN"), getAllUsers);
router.get("/:id", verifyToken, authorizeRole("ADMIN"), getSingleUser);

export default router;