// backend/src/types/index.ts
import { Request, Response, NextFunction } from 'express';

export interface AuthRequest extends Request {
  user: {
    id: string;
    username: string;
  };
}

export interface AuthenticatedSocket {
  userId?: string;
  username?: string;
}

export type AuthRequestHandler = (
  req: AuthRequest,
  res: Response,
  next?: NextFunction
) => void | Promise<void> | Response;

// Extend Express Request interface for Socket.io
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        username: string;
      };
    }
  }
}

// Socket.io interface extensions
declare module 'socket.io' {
  interface Socket {
    userId?: string;
    username?: string;
  }
}