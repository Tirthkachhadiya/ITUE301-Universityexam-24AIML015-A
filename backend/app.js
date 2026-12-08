import express from 'express';
import cors from 'cors';
import requestLogger from './middleware/requestLogger.js';
import notFound from './middleware/notFound.js';
import errorHandler from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import hubRoutes from './routes/hubRoutes.js';
import parcelRoutes from './routes/parcelRoutes.js';

const app = express();

app.use(requestLogger);
app.use(cors({ exposedHeaders: ['X-Cache'] }));
app.use(express.json());

app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({ success: true, message: 'SwiftParcel API is running' });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
