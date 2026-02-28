import 'dotenv/config';
import http from 'http';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import config from './src/config';
import complaintRoutes from './src/routes/complaintRoutes';
import chatRoutes from './src/routes/chatRoutes';
import uploadRoutes from './src/routes/uploadRoutes';

const app = express();
const httpServer = http.createServer(app);

// ── Socket.IO ─────────────────────────────────────────────────────────────
const io = new Server(httpServer, {
    cors: { origin: '*', methods: ['GET', 'POST'] },
});

app.set('io', io);

io.on('connection', (socket) => {
    console.log(`[Socket] + ${socket.id}`);
    socket.on('disconnect', () => console.log(`[Socket] - ${socket.id}`));
});

// ── Middleware ────────────────────────────────────────────────────────────
app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PATCH', 'OPTIONS'] }));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

if (config.nodeEnv === 'development') {
    app.use((req: Request, _res: Response, next: NextFunction) => {
        console.log(`${req.method} ${req.url}`);
        next();
    });
}

// ── Health ────────────────────────────────────────────────────────────────
app.get('/health', (_req: Request, res: Response) => {
    res.json({
        status: 'ok',
        service: 'ApnaSamadhan Backend (TypeScript)',
        timestamp: new Date().toISOString(),
        geminiReady: !!(config.geminiApiKey && config.geminiApiKey !== 'your_gemini_api_key_here'),
    });
});

// ── Routes ────────────────────────────────────────────────────────────────
app.use('/api/complaints', complaintRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/upload', uploadRoutes);

// ── 404 ───────────────────────────────────────────────────────────────────
app.use((_req: Request, res: Response) => {
    res.status(404).json({ success: false, error: 'Route not found' });
});

// ── Error Handler ─────────────────────────────────────────────────────────
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[Error]', err.message);
    res.status(500).json({ success: false, error: 'Internal server error' });
});

// ── Start ─────────────────────────────────────────────────────────────────
httpServer.listen(config.port, () => {
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  ApnaSamadhan Backend (TypeScript)');
    console.log(`  HTTP  → http://localhost:${config.port}`);
    console.log(`  WS    → ws://localhost:${config.port}`);
    console.log(`  Gemini → ${config.geminiApiKey ? 'READY' : 'NO KEY'}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
});
