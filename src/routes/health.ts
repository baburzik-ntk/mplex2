import express from 'express';
import { db } from '../services/firebase';
import { redis } from '../services/redis';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    // Check Firestore
    await db.collection('_health').doc('check').set({ 
      timestamp: new Date(),
      status: 'ok' 
    });
    
    const services: any = {
      firestore: 'connected',
      server: 'running'
    };
    
    // Check Redis if available
    if (redis) {
      try {
        await redis.ping();
        services.redis = 'connected';
      } catch {
        services.redis = 'disconnected';
      }
    }
    
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services,
      uptime: process.uptime()
    });
  } catch (error) {
    res.status(500).json({
      status: 'unhealthy',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

export default router;