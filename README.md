# HomeServe – Home Service Management System

A full-stack home service management platform that connects customers with service providers, simplifies service bookings, manages recurring schedules and provides centralized administrative control.

Built using the **MERN Stack** and deployed on **AWS EC2** using Docker, Docker Compose and GitHub Actions CI/CD.

---

## 🌐 Live Application

**Live Application URL:** http://32.192.241.154

Explore the deployed application

---

## 📌 Project Overview

HomeServe provides a centralized platform for managing home maintenance services.

The application supports three user roles:

- **Customer:** Explore services, book appointments, manage schedules and submit feedback.
- **Partner:** Manage professional profiles, view pending requests and accept service bookings.
- **Admin:** Manage services, customers, partners, bookings, schedules and feedback.

The project also incorporates automated testing, containerization and cloud deployment practices.

---

## ✨ Features

### Authentication & Authorization
- User registration and login.
- JWT-based authentication.
- Role-based access control.
- Protected routes and API endpoints.
- Separate functionality for customers, partners and administrators.

### Customer Features
- Browse and explore available services.
- View service details, pricing and ratings.
- Create service booking requests.
- Manage bookings.
- Create and manage recurring schedules.
- Submit ratings and feedback.
- Manage personal profiles and addresses.
- Receive application notifications.

### Partner Features
- Manage professional information.
- Add experience and offered services.
- Configure availability.
- View pending service requests.
- Accept and manage service requests.
- View accepted bookings.

### Admin Features
- Manage available services.
- View all registered customers.
- View all registered partners.
- Monitor service bookings.
- Manage recurring schedules.
- View and manage feedback.

### Additional Features
- Real-time notifications using Socket.IO.
- Recurring scheduling with Node Cron.
- Form validation using Zod.
- Server-state management using TanStack Query.
- Responsive user interface.

---

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Router
- Zustand
- TanStack Query
- TanStack Form
- Zod
- Axios

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- Socket.IO
- Node Cron

### Testing
- Vitest
- React Testing Library
- Supertest
- Mongodb memory server

### DevOps & Deployment
- Docker
- Docker Compose
- AWS EC2
- GitHub Actions
- MongoDB Atlas
- Nginx

---

---

## 🚀 Local Development Setup

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Git
- Docker Desktop or Docker Engine
- MongoDB Atlas account

### 1. Clone the Repository

```bash
git clone https://github.com/HUMAIDV/home-service-mgmt-app.git
cd home-service-mgmt
```

### 2. Configure Environment Variables

Create the required `.env` files for the frontend and backend.

Example backend configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=your_frontend_url
```

Example frontend configuration:

```env
VITE_API_URL=your_backend_api_url
```

---

## 📂 Project Structure

The project follows a modular full-stack architecture.

```text
HomeServe/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── store/
│   │   ├── tests/
│   │   └── ...
│   │
│   ├── public/
│   ├── package.json
│   └── ...
│
├── server/
│   ├── models/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── ...
│   └── package.json
│
├── docker-compose.yml
├── Dockerfile
├── .github/
│   └── workflows/
│       └── [CI/CD workflow file]
│
└── README.md
```

*Adjust the structure according to your actual repository.*

---

## 🔐 Security Considerations

- JWT-based authentication.
- Role-based authorization.
- Protected API endpoints.
- Environment-based configuration.
- Sensitive credentials excluded from version control.
- AWS EC2 security group configuration.

---

## 🔮 Future Improvements

- Online payment gateway integration.
- Email and SMS notifications.
- Advanced service provider search.
- Analytics and reporting dashboard.
- Application monitoring and centralized logging.
- Mobile application.

---

## 👨‍💻 Author

**Humaid Valsadwala**

Full Stack Developer
