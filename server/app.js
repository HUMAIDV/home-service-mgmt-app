import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import partnerRoutes from './routes/partnerRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import serviceRequestRoutes from './routes/serviceRequestRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import recurringScheduleRoutes from './routes/recurringScheduleRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';
import { configDotenv } from 'dotenv';
import path from 'path'
import { fileURLToPath } from 'url'

configDotenv();

const app = express();

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const publicDir = path.join(__dirname, 'public')

app.use(express.json());
app.use(cookieParser());
app.use(express.static(publicDir))

// app.use(cors())
app.use(cors({
    origin: [ process.env.APP_URL , process.env.APP_URL_LOCALHOST ] ,
    credentials: true
}));

app.get('/api', (req, res) => {
    res.send('Welcome');
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/partners', partnerRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/service-requests', serviceRequestRoutes);
app.use('/api/feedbacks', feedbackRoutes);
app.use('/api/recurring-schedules', recurringScheduleRoutes);
app.use('/api/notifications', notificationRoutes);

app.get('*name', (req,res)=> {
    res.sendFile(path.join(publicDir, 'index.html'))
})

app.use(errorHandler);

export default app;