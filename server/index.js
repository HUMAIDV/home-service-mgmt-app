// import express from 'express'
// import { configDotenv } from 'dotenv';
// import { connectDB } from './config/db.js';
// import { errorHandler } from './middleware/errorHandler.js';
// import authRoutes from './routes/authRoutes.js'
// import userRoutes from './routes/userRoutes.js'
// import partnerRoutes from './routes/partnerRoutes.js'
// import serviceRoutes from './routes/serviceRoutes.js'
// import serviceRequestRoutes from './routes/serviceRequestRoutes.js'
// import feedbackRoutes from './routes/feedbackRoutes.js'
// import recurringScheduleRoutes from './routes/recurringScheduleRoutes.js'
// import notificationRoutes from './routes/notificationRoutes.js';
// import cookieParser from 'cookie-parser';
// import cors from 'cors'
// import { createServer } from 'http'
// import { initSocket } from './config/socket.js';
// // import './jobs/recurringScheduleJob.js';

// configDotenv()
// connectDB()

// const port = process.env.PORT
// const appUrl = process.env.APP_URL

// const app = express();
// const httpServer = createServer(app)

// initSocket(httpServer)

// app.use(express.json())
// app.use(cookieParser());

// app.use(cors({
//     origin: appUrl,
//     credentials: true
// }))

// app.get('/',(req,res)=>{res.send("Welcome")})
// app.use('/api/auth', authRoutes)
// app.use('/api/users', userRoutes)
// app.use('/api/partners', partnerRoutes)
// app.use('/api/services', serviceRoutes)
// app.use('/api/service-requests', serviceRequestRoutes)
// app.use('/api/feedbacks', feedbackRoutes)
// app.use('/api/recurring-schedules', recurringScheduleRoutes)
// app.use('/api/notifications', notificationRoutes);

// app.use(errorHandler)

// httpServer.listen(port, ()=>console.log(`Server is running on : http://localhost:${port}`))

import { configDotenv } from 'dotenv';
import { createServer } from 'http';

import app from './app.js';
import { connectDB } from './config/db.js';
import { initSocket } from './config/socket.js';
import './jobs/recurringScheduleJob.js';

configDotenv();

const port = process.env.PORT;

const startServer = async () => {
    await connectDB();

    const httpServer = createServer(app);

    initSocket(httpServer);

    httpServer.listen(port, () => {
        console.log(`Server is running on: http://localhost:${port}`);
    });
};

startServer();