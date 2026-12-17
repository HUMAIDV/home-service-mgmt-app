import { Server } from "socket.io";
import { configDotenv } from 'dotenv';
import jwt from 'jsonwebtoken';

configDotenv()
const appUrl = process.env.APP_URL
const appUrlLocalhost = process.env.APP_URL_LOCALHOST

let io;

export const initSocket = (httpServer) => {
    io = new Server(httpServer, {
        cors: {
            origin: [appUrl,appUrlLocalhost],
            credentials: true
        }
    })

    io.use((socket, next) => {

        try {
            const cookieHeader = socket.handshake.headers.cookie || '';

            const tokenCookie = cookieHeader
                .split(';')
                .map(cookie => cookie.trim())
                .find(cookie => cookie.startsWith('token='));

            const token = tokenCookie
                ? decodeURIComponent(tokenCookie.substring(6))
                : null;

            if (!token) {
                return next(new Error('Not authenticated'));
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            socket.user = decoded;

            next();

        } catch (error) {
            console.log('Authentication error:', error.name, error.message);
            next(new Error('Invalid or expired token'));
        }
    });


    io.on('connection', (socket) => {

        const userId = socket.user.id;

        socket.join(`user_${userId}`)

        console.log("User connected:", userId)

        socket.on('disconnect', () => {
            console.log("User disconnected:", userId)
        })
    })

    return io;
}

export const getIO = () => {
    if (!io) {
        throw new Error('Socket.IO has not been initialized');
    }
    return io;
}