import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from '../config/database.js';
import authRoutes from '../Routes/authRoutes.js';
import assuranceRoutes from '../Routes/assuranceRoutes.js';
import allergyRoutes from '../Routes/allergyRoutes.js';
import patientFolderRoutes from '../Routes/patientMedicalFolderRoutes.js';
import adminRoutes from '../Routes/adminRoutes.js';
import profileRoutes from '../Routes/profileRoutes.js';
import { swaggerUi, specs } from '../config/swagger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load Environment Variables
dotenv.config({ path: path.join(__dirname, '../.env') });

// Initialize Express App
const app = express();

// Connect to Database
connectDB();

// Global Middlewares
// app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/assurances', assuranceRoutes);
app.use('/api/allergies', allergyRoutes);
app.use('/api/patients', patientFolderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/profile', profileRoutes);

app.get('/', (req, res) => {
  res.send('✅ API is running...');
});

// Start the Server
app.listen(process.env.PORT, () => {
  console.log(`🚀 Server running on port ${process.env.PORT}`);
});