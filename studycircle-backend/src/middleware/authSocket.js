import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const authSocketMiddleware = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('No token'));
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('name email');
    if (!user) return next(new Error('Invalid user'));
    socket.user = user;
    next();
  } catch (err) {
    next(new Error('Unauthorized'));
  }
};
