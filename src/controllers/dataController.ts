import { Request, Response } from 'express';

// Data controller for /data endpoint
export class DataController {
  public static async getData(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.headers.userid as string;
      
      // TODO: Replace with real data from database
      const responseData = {
        success: true,
        message: 'Data retrieved successfully',
        timestamp: new Date().toISOString(),
        user: {
          id: userId,
          requestTime: new Date().toISOString()
        },
        data: {
          id: Math.floor(Math.random() * 1000),
          value: 'Sample data value',
          description: 'This is sample data from the API',
          category: 'general',
          status: 'active'
        },
        metadata: {
          version: '1.0.0',
          endpoint: '/data',
          method: 'GET'
        }
      };
      
      res.status(200).json(responseData);
      
    } catch (error) {
      console.error('Error in getData controller:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'Failed to retrieve data',
        timestamp: new Date().toISOString()
      });
    }
  }
}
