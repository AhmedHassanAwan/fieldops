import express from "express";
import { createJob, getAllJobs, getSingleJob, updateJob, updateJobStatus, getJobStats } from "../controller/jobController.js";
import { verifyToken, authorizeRole } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", verifyToken, authorizeRole("ADMIN"), createJob);
router.get("/", verifyToken, authorizeRole("ADMIN"), getAllJobs);
router.get("/stats", verifyToken, authorizeRole("ADMIN"), getJobStats); 
router.get("/:id", verifyToken, authorizeRole("ADMIN"), getSingleJob);
router.put("/:id", verifyToken, authorizeRole("ADMIN"), updateJob);

export default router;

  



