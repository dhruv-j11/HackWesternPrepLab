import { Request, Response, NextFunction } from 'express';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error(err.stack);

  if (err.name === 'ValidationError') {
    return res.status(400).json({ 
      error: 'Validation error',
      details: err.message 
    });
  }

  if (err.name === 'MongoError' && (err as any).code === 11000) {
    return res.status(400).json({ 
      error: 'Duplicate entry',
      details: 'This record already exists' 
    });
  }

  if (err.message.includes('Only PDF files are allowed')) {
    return res.status(400).json({ error: err.message });
  }

  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
};
