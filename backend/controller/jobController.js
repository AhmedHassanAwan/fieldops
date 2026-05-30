import prisma from "../lib/prisma.js";
import STATUS from "../constant/StatusCode.js";

const VALID_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"];



export const createJob = async (req, res) => {
  const {
    title,
    description,
    location,
    priority,
    clientId,
    technicianId,
    scheduledDate,
    scheduledTime,
    notes,
  } = req.body;

  if (!title || !priority || !clientId || !scheduledDate || !scheduledTime || !description || !location) {
    return res.status(STATUS.BAD_REQUEST).json({
      message: "All fields are required.",
    });
  }

  if (!VALID_PRIORITIES.includes(priority)) {
    return res.status(STATUS.BAD_REQUEST).json({
      message: "Invalid priority. Must be LOW, MEDIUM, HIGH or URGENT",
    });
  }

  try {
  
    const lastJob = await prisma.job.findFirst({
      orderBy: { id: "desc" },
      select: { id: true }
    });
    const nextNumber = lastJob ? lastJob.id + 1 : 1;
    const jobCode = `JOB-${String(nextNumber).padStart(3, "0")}`;

  
    const client = await prisma.user.findUnique({
      where: { id: parseInt(clientId) },
      select: { id: true, role: true }
    });

    if (!client || client.role !== "CLIENT") {
      return res.status(STATUS.BAD_REQUEST).json({
        message: "Invalid clientId. User must exist and have CLIENT role.",
      });
    }

    if (technicianId) {
      const technician = await prisma.user.findUnique({
        where: { id: parseInt(technicianId) },
        select: { id: true, role: true }
      });

      if (!technician || technician.role !== "TECHNICIAN") {
        return res.status(STATUS.BAD_REQUEST).json({
          message: "Invalid technicianId. User must exist and have TECHNICIAN role.",
        });
      }
    }

    const job = await prisma.job.create({
      data: {
        jobCode,
        title,
        description,
        location,
        priority,
        notes,
        status: technicianId ? "ASSIGNED" : "PENDING",
        clientId: parseInt(clientId),
        technicianId: technicianId ? parseInt(technicianId) : null,
        scheduledDate: new Date(scheduledDate),
        scheduledTime,
      },
      include: {
        client: { select: { id: true, name: true, email: true } },
        technician: { select: { id: true, name: true, email: true } },
      },
    });

    return res.status(STATUS.CREATED).json({
      message: "Job created successfully",
      data: job,
    });

  } catch (error) {
    return res.status(STATUS.INTERNAL_SERVER_ERROR).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};



export const getAllJobs = async (req, res) => {
  try {
    const jobs = await prisma.job.findMany({
      select: {
        id: true,
        jobCode: true,
        title: true,
        status: true,
        priority: true,
        scheduledDate: true,

        client: {
          select: {
            id: true,
            name: true,
          },
        },

        technician: {
          select: {
            id: true,
            name: true,
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(STATUS.OK).json({
      message: "Jobs fetched successfully",
      count: jobs.length,
      data: jobs,
    });
  } catch (error) {
    return res.status(STATUS.INTERNAL_SERVER_ERROR).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};




export const getJobStats = async (req, res) => {
  try {
    // 1. Date range for "Today" (UTC/Server independent tracking)
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // 2. Parallel Execution using Promise.all (Bohat fast chalega)
    const [totalJobs, inProgress, completedToday, urgentTasks] = await Promise.all([
      // Total Jobs
      prisma.job.count(),

      // In Progress Jobs
      prisma.job.count({
        where: { status: "IN_PROGRESS" },
      }),

      // Completed Today
      prisma.job.count({
        where: {
          status: "COMPLETED",
          updatedAt: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },
      }),

      // Urgent Tasks (Pending/Not Completed)
      prisma.job.count({
        where: {
          priority: "URGENT",
          status: { not: "COMPLETED" },
        },
      }),
    ]);

    // 3. Response
    return res.status(STATUS.OK).json({
      message: "Dashboard stats fetched successfully",
      data: {
        totalJobs,
        inProgress,
        completedToday,
        urgentTasks,
      },
    });
  } catch (error) {
    return res.status(STATUS.INTERNAL_SERVER_ERROR).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};



export const getSingleJob = async (req, res) => {
  const { id } = req.params;

  if (isNaN(parseInt(id))) {
    return res.status(STATUS.BAD_REQUEST).json({ message: "Invalid job ID" });
  }

  try {
    const job = await prisma.job.findUnique({
      where: { id: parseInt(id) },
      select: {
        jobCode: true,
        title: true,
        description: true,
        location: true,
        priority: true,
        status: true,
        scheduledDate: true,
        scheduledTime: true,
        notes: true,
        client: { select: { id: true, name: true, email: true } },
        technician: { select: { id: true, name: true, email: true } },
      },
    });

    if (!job) {
      return res.status(STATUS.NOT_FOUND).json({ message: "Job not found" });
    }

    return res.status(STATUS.OK).json({
      message: "Job fetched successfully",
      data: {
        jobCode: `#${job.jobCode}`,
        title: job.title,
        description: job.description,
        location: job.location,
        priority: job.priority,
        status: job.status,
        scheduledDate: job.scheduledDate
          ? new Date(job.scheduledDate).toISOString().split("T")[0]
          : null,
        scheduledTime: job.scheduledTime || null,
        notes: job.notes || null,
        client: job.client,
        technician: job.technician || null,
      },
    });

  } catch (error) {
    return res.status(STATUS.INTERNAL_SERVER_ERROR).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};



export const updateJob = async (req, res) => {
  const { id } = req.params;
  const { title, description, location, priority, clientId, technicianId, scheduledDate, scheduledTime, notes} = req.body;

  if (isNaN(parseInt(id))) {
    return res.status(STATUS.BAD_REQUEST).json({ 
      message: "Invalid job ID" 
    });
  }
  
  if (priority && !VALID_PRIORITIES.includes(priority)) {
    return res.status(STATUS.BAD_REQUEST).json({ 
      message: "Invalid priority. Must be LOW, MEDIUM, HIGH or URGENT" 
    });
  }

  try {
    const existingJob = await prisma.job.findUnique({ 
      where: { id: parseInt(id) } 
    });

    if (!existingJob) {
      return res.status(STATUS.NOT_FOUND).json({ 
        message: "Job not found" 
      });
    }

    if (clientId && parseInt(clientId) !== existingJob.clientId) {
      const client = await prisma.user.findUnique({ 
        where: { id: parseInt(clientId) },
        select: { id: true, role: true } 
      });

      if (!client || client.role !== "CLIENT") {
        return res.status(STATUS.BAD_REQUEST).json({ 
          message: "Invalid clientId. User must be a CLIENT." 
        });
      }
    }

    if (technicianId && parseInt(technicianId) !== existingJob.technicianId) {
      const technician = await prisma.user.findUnique({ 
        where: { id: parseInt(technicianId) },
        select: { id: true, role: true }  
      });
      if (!technician || technician.role !== "TECHNICIAN") {
        return res.status(STATUS.BAD_REQUEST).json({ 
          message: "Invalid technicianId. User must be a TECHNICIAN." 
        });
      }
    }

    const updatedJob = await prisma.job.update({
      where: { id: parseInt(id) },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(location && { location }),
        ...(priority && { priority }),
        ...(notes && { notes }),
        ...(clientId && { clientId: parseInt(clientId) }),
        ...(technicianId && { technicianId: parseInt(technicianId) }),
        ...(scheduledDate && { scheduledDate: new Date(scheduledDate) }),
        ...(scheduledTime && { scheduledTime }),
        ...(technicianId && !existingJob.technicianId && { status: "ASSIGNED" }),
      },
      include: {
        client: { select: { id: true, name: true, email: true } },
        technician: { select: { id: true, name: true, email: true } },
      },
    });

    return res.status(STATUS.OK).json({
      message: "Job updated successfully",
      data: updatedJob,
    });

  } catch (error) {
    return res.status(STATUS.INTERNAL_SERVER_ERROR).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};





