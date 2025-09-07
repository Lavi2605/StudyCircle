// server.js
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// --------------------
// Fix for ES Modules & dotenv
// --------------------
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env at the very top, before anything else
dotenv.config({ path: path.join(__dirname, '.env') });

// --------------------
// Imports
// --------------------
import express from 'express';
import http from 'http';
import { Server as IOServer } from 'socket.io';
import mongoose from 'mongoose';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import 'express-async-errors';

import authRoutes from './src/routes/auth.js';
import groupRoutes from './src/routes/groups.js';
import taskRoutes from './src/routes/tasks.js';
import resourceRoutes from './src/routes/resources.js';
import messageRoutes from './src/routes/messages.js';
import { connectDB } from './src/config/db.js';
import { authSocketMiddleware } from './src/middleware/authSocket.js';
import Message from './src/models/Message.js';

// --------------------
// App & Server
// --------------------
const app = express();
const server = http.createServer(app);

// --------------------
// MongoDB Connection
// --------------------
// Use centralized connectDB helper to avoid double-connecting

// --------------------
// Socket.io
// --------------------
const io = new IOServer(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET','POST','PUT','DELETE'],
  }
});

// --------------------
// Middlewares
// --------------------
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  methods: ['GET','POST','PUT','DELETE'],
}));
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// Ensure uploads dir exists
import fs from 'fs';
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

// --------------------
// Routes
// --------------------
app.get('/', (req, res) => res.json({ ok: true, name: 'StudyCircle API' }));
app.use('/api/auth', authRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/messages', messageRoutes);

// --------------------
// Database setup
await connectDB();

// --------------------
// Socket events
// --------------------
io.use(authSocketMiddleware);
io.on('connection', (socket) => {
  const user = socket.user;

  // join room for a group
  socket.on('join_group', ({ groupId }) => {
    socket.join(`group:${groupId}`);
  });

  // message event
  socket.on('send_message', async ({ groupId, content }) => {
    if (!groupId || !content) return;

    const msg = await Message.create({
      groupId,
      sender: user._id,
      content
    });

    const populated = await msg.populate('sender', 'name email');
    io.to(`group:${groupId}`).emit('message_received', populated);
  });
});

// --------------------
// Start server
// --------------------
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
