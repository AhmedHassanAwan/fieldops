import bcrypt from "bcrypt";
import prisma from "../lib/prisma.js";
import STATUS from "../constant/StatusCode.js";

export const createUser = async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!["TECHNICIAN", "CLIENT"].includes(role)) {
    return res.status(STATUS.BAD_REQUEST).json({ message: "Invalid role. Only TECHNICIAN or CLIENT can be added." });
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(STATUS.BAD_REQUEST).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
      },
    });

    res.status(STATUS.CREATED).json({
      message: "User created successfully",
      user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
    });
  } catch (error) {
    res.status(STATUS.INTERNAL_SERVER_ERROR).json({ message: "Internal server error", error: error.message });
  }
};


export const getSingleUser = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return res.status(STATUS.NOT_FOUND).json({ message: "User not found" });
    }

    res.status(STATUS.OK).json(user);
  } catch (error) {
    res.status(STATUS.INTERNAL_SERVER_ERROR).json({ message: "Internal server error", error: error.message });
  }
};



export const getAllUsers = async (req, res) => {
  const { role } = req.query;

  try {
    const filters = {};
    if (role) {
      if (!["ADMIN", "TECHNICIAN", "CLIENT"].includes(role)) {
        return res.status(STATUS.BAD_REQUEST).json({ message: "Invalid role filter" });
      }
      filters.role = role;
    }

    const users = await prisma.user.findMany({
      where: filters,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    res.status(STATUS.OK).json(users);
  } catch (error) {
    res.status(STATUS.INTERNAL_SERVER_ERROR).json({ message: "Internal server error", error: error.message });
  }
};
