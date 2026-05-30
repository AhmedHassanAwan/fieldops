import bcrypt from "bcrypt";
import prisma from "../lib/prisma.js";
import STATUS from "../constant/StatusCode.js";

export const createClient = async (req, res) => {
  const { name, email, password, phone, address, companyName, notes } = req.body;

  if (!name || !email || !password | !phone || !address || !companyName || !notes) {
    return res.status(STATUS.BAD_REQUEST).json({ message: "All fields are required." });
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(STATUS.BAD_REQUEST).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const client = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: "CLIENT",
        phone,
        address,
        companyName,
        notes,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        address: true,
        companyName: true,
        notes: true,
        createdAt: true,
      }
    });

    return res.status(STATUS.CREATED).json({
      message: "Client created successfully",
      data: client,
    });
  } catch (error) {
    return res.status(STATUS.INTERNAL_SERVER_ERROR).json({ message: "Internal server error", error: error.message });
  }
};

export const getAllClients = async (req, res) => {
  try {
    const clients = await prisma.user.findMany({
      where: { role: "CLIENT" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        companyName: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(STATUS.OK).json({
      message: "Clients fetched successfully",
      count: clients.length,
      data: clients,
    });
  } catch (error) {
    return res.status(STATUS.INTERNAL_SERVER_ERROR).json({ message: "Internal server error", error: error.message });
  }
};

export const getSingleClient = async (req, res) => {
  const { id } = req.params;

  try {
    const client = await prisma.user.findFirst({
      where: { id: parseInt(id), role: "CLIENT" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        address: true,
        companyName: true,
        notes: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!client) {
      return res.status(STATUS.NOT_FOUND).json({ message: "Client not found" });
    }

    return res.status(STATUS.OK).json({
      message: "Client fetched successfully",
      data: client,
    });
  } catch (error) {
    return res.status(STATUS.INTERNAL_SERVER_ERROR).json({ message: "Internal server error", error: error.message });
  }
};

export const updateClient = async (req, res) => {
  const { id } = req.params;
  const data = req.body;

  try {
    const existingClient = await prisma.user.findFirst({
      where: { id: parseInt(id), role: "CLIENT" },
    });

    if (!existingClient) {
      return res.status(STATUS.NOT_FOUND).json({ message: "Client not found" });
    }

    const updatedClient = await prisma.user.update({
      where: { id: parseInt(id) },
      data: {
        name: data.name || undefined,
        email: data.email || undefined,
        phone: data.phone || undefined,
        address: data.address || undefined,
        companyName: data.companyName || undefined,
        notes: data.notes || undefined,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        companyName: true,
        notes: true,
      }
    });

    return res.status(STATUS.OK).json({
      message: "Client updated successfully",
      data: updatedClient,
    });
  } catch (error) {
    return res.status(STATUS.INTERNAL_SERVER_ERROR).json({ message: "Internal server error", error: error.message });
  }
};
