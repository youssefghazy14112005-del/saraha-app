import express from 'express';
import helmet from 'helmet';
import { config } from './config.js';
import authRoutes from './modules/authentication/auth.routes.js';
import userRoutes from './modules/user/user.routes.js';
import messageRoutes from './modules/message/message.routes.js';
import { globalErrorHandling, notFound } from './middleware/error.middleware.js';

const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use('/uploads', express.static(config.uploadDir, { dotfiles: 'deny', index: false }));

app.get('/', (req, res) => res.status(200).json({ success: true, message: 'Welcome to Sarah App API' }));
app.get('/health', (req, res) => res.status(200).json({ success: true, data: { status: 'ok', environment: config.nodeEnv } }));
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/messages', messageRoutes);
app.use(notFound);
app.use(globalErrorHandling);

export default app;
