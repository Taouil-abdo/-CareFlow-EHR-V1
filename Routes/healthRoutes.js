import express from 'express';
import mongoose from 'mongoose';

const router = express.Router();

// Health check endpoint
router.get('/health', async (req, res) => {
    const health = {
        uptime: process.uptime(),
        timestamp: Date.now(),
        status: 'OK',
        services: {
            database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
            memory: {
                used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + ' MB',
                total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + ' MB'
            }
        },
        environment: process.env.NODE_ENV || 'development'
    };

    const statusCode = health.services.database === 'connected' ? 200 : 503;
    res.status(statusCode).json(health);
});

// Readiness check (for Kubernetes/Docker)
router.get('/ready', async (req, res) => {
    if (mongoose.connection.readyState === 1) {
        res.status(200).json({ status: 'ready' });
    } else {
        res.status(503).json({ status: 'not ready' });
    }
});

// Liveness check (for Kubernetes/Docker)
router.get('/live', (req, res) => {
    res.status(200).json({ status: 'alive' });
});

export default router;
