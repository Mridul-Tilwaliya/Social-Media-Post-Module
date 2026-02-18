import { Request, Response, NextFunction } from 'express';
import { AppError } from './errorHandler';

export const validateRequest = (schema: any) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.body) {
            return next(new AppError('Request body is missing', 400));
        }

        const missingFields: string[] = [];
        
        for (const key of Object.keys(schema)) {
            // Check if field is required and missing
            if (schema[key].required && (req.body[key] === undefined || req.body[key] === null || req.body[key] === '')) {
                 missingFields.push(key);
            }
        }

        if (missingFields.length > 0) {
            return next(new AppError(`Missing required fields: ${missingFields.join(', ')}`, 400));
        }
        
        next();
    };
};
