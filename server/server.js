import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import helmet from 'helmet';
import compression from 'compression';
import connectDB from '../config/database.js';
import logger from '../utils/logger.js';
import {specs} from '../config/swagger.js';
import AppError from '../utils/appError.js';
import globalErrorHandler from '../middlewares/errorMiddleware.js';
import authRoutes from '../Routes/authRoutes.js';
import assuranceRoutes from '../Routes/assuranceRoutes.js';
import allergyRoutes from '../Routes/allergyRoutes.js';
import MedicalFolderRoutes from '../Routes/MedicalFolderRoutes.js';
import adminRoutes from '../Routes/adminRoutes.js';
import profileRoutes from '../Routes/profileRoutes.js';
import patientRoutes from '../Routes/patientRoutes.js';
import doctorRoutes from '../Routes/doctorRoutes.js';
import consultationRoutes from '../Routes/consultationRoutes.js';
import prescriptionRoutes from '../Routes/prescriptionRoutes.js';
import pharmacyRoutes from '../Routes/pharmacyRoutes.js';
import laboratoryRoutes from '../Routes/laboratoryRoutes.js';
import documentRoutes from '../Routes/documentRoutes.js';
import healthRoutes from '../Routes/healthRoutes.js';

// Load environment variables
dotenv.config();

// Initialize Express App
const app = express();

// Connect to Database only if not in test mode
if (process.env.NODE_ENV !== 'test') {
  connectDB();
}

// Security Middlewares
app.use(helmet()); // Security headers
app.use(compression()); // Compress responses

// Global Middlewares
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:5174' , 'http://localhost:5179' ],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// HTTP Request Logging
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// Health Check Routes (public)
app.use('/api', healthRoutes);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/assurances', assuranceRoutes);
app.use('/api/allergies', allergyRoutes);
app.use('/api/patients', MedicalFolderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/patient', patientRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/consultations', consultationRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/pharmacies', pharmacyRoutes);
app.use('/api/laboratory', laboratoryRoutes);
app.use('/api/documents', documentRoutes);

app.get('/', (req, res) => {
  res.send('✅ CareFlow EHR API is running...');
});

// Handle Unhandled Routes
// app.all('*', (req, res, next) => {
//   next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
// });

// Global Error Handler
app.use(globalErrorHandler);

// Export app for testing
export default app;

// Start the Server
const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📚 API Documentation: http://localhost:${PORT}/api-docs`);
    console.log(`❤️  Health Check: http://localhost:${PORT}/api/health`);
  });
}