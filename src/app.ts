import express from 'express';
import type { Application, Request, Response } from 'express';
import notFound from './middleware/not-found.middleware';
import globalErrorHandler from './middleware/error.middleware';
import router from './routes';

const app: Application = express();

// parsers
app.use(express.json());

const test = (req: Request, res: Response) => {
    res.send({ message: 'Event Hive Server is Running...' });
};

// test route
app.get('/', test);

// application routes
app.use('/api/v1', router);

// global error handler
app.use(globalErrorHandler);

// not found route
app.use(notFound);

export default app;
