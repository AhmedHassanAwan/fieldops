import bcrypt from "bcrypt";
import prisma from "../lib/prisma.js";
import { generateAccessToken, generateRefreshToken } from "../utils/jwtUtils.js";
import jwt from "jsonwebtoken";
import STATUS from "../constant/StatusCode.js";

export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(STATUS.UNAUTHORIZED).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(STATUS.UNAUTHORIZED).json({ message: "Invalid credentials" });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);



    return res.status(STATUS.OK).json({
      message: "Login successful",
      data: {
        accessToken,
        refreshToken,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      },
    });


  } catch (error) {
    res.status(STATUS.INTERNAL_SERVER_ERROR).json({ message: "Internal server error", error: error.message });
  }
};




export const refreshToken = async (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(STATUS.UNAUTHORIZED).json({ message: "Refresh token required" });

  try {
    const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    const user = await prisma.user.findUnique({ where: { id: decoded.id } });

    if (!user) return res.status(STATUS.UNAUTHORIZED).json({ message: "User not found" });

    const accessToken = generateAccessToken(user);
    res.json({ accessToken });
  } catch (error) {
    res.status(STATUS.FORBIDDEN).json({ message: "Invalid refresh token" });
  }
};







