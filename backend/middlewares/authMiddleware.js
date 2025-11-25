import jwt from "jsonwebtoken";
import { UserModel } from "../auth/UserModel.js";

const authMiddleware = async (req, res, next) => {
  try {
    console.log('Auth middleware - cookies:', req.cookies);
    // Get token from cookies
    const token = req.cookies.jwt;

    if (!token) {
      console.log('Auth middleware - No token found');
      return res.status(401).json({ message: "Access denied. No token provided." });
    }
    
    console.log('Auth middleware - Token found:', token.substring(0, 20) + '...');

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Find user by email from token
    const user = await UserModel.findOne({ email: decoded.email });
    
    if (!user) {
      return res.status(401).json({ message: "Invalid token. User not found." });
    }

    // Add user info to request object
    req.user = {
      id: user._id,
      email: user.email,
      name: user.name
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: "Invalid token." });
    } else if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: "Token expired." });
    } else {
      return res.status(500).json({ message: "Authentication error: " + error.message });
    }
  }
};

export { authMiddleware };
