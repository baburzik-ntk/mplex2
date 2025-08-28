// backend/src/middleware/metrics.ts
import { Request, Response, NextFunction } from 'express';

interface RequestMetrics {
  method: string;
  path: string;
  statusCode: number;
  duration: number;
  timestamp: string;
  userAgent?: string;
  ip: string;
}

export const metricsMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  const originalSend = res.send;

  // Override res.send to capture metrics when response is sent
  res.send = function(body) {
    const duration = Date.now() - start;
    
    const metrics: RequestMetrics = {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration,
      timestamp: new Date().toISOString(),
      userAgent: req.get('User-Agent'),
      ip: req.ip || req.connection.remoteAddress || 'unknown'
    };

    // Log metrics (in production, you'd send this to a monitoring service)
    if (process.env.NODE_ENV === 'development') {
      console.log(`[${metrics.timestamp}] ${metrics.method} ${metrics.path} - ${metrics.statusCode} - ${metrics.duration}ms`);
    }

    // In production, you could send metrics to CloudWatch, DataDog, etc.
    if (process.env.NODE_ENV === 'production') {
      // Example: Send to CloudWatch
      // await sendMetricsToCloudWatch(metrics);
      
      // For now, just log important metrics
      if (metrics.statusCode >= 400 || metrics.duration > 2000) {
        console.error('Performance/Error metric:', JSON.stringify(metrics));
      }
    }

    return originalSend.call(this, body);
  };

  next();
};

// Helper function to track custom business metrics
export const trackUserAction = (action: string, userId: string, metadata?: any) => {
  const metric = {
    action,
    userId,
    timestamp: new Date().toISOString(),
    metadata
  };

  // Log user actions for analytics
  console.log('User action:', JSON.stringify(metric));
  
  // In production, send to analytics service
  // await sendToAnalytics(metric);
};