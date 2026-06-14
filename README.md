# MediCare HDMS v1.0 (Full-Stack)

Healthcare Data Management System — built with React + Vite frontend, and a Node.js/Express + MySQL backend.

## Stack
**Frontend:** React 18 · Vite · React Router v6 · Tailwind CSS · Recharts · Lucide React  
**Backend:** Node.js · Express.js · MySQL2 · JWT Authentication

## Run the Backend

1. Install XAMPP or another MySQL server and make sure it is running on port `3306`.
2. Create a database called `medcare_hdms`.
3. Go into the backend folder:
```bash
cd healthcare-backend
npm install
npm run dev
```

## Run the Frontend

Open a new terminal and go to the root project folder:
```bash
npm install
npm run dev
```

Open http://localhost:5173

## Login
The application now uses real backend authentication via JWT and a MySQL database.
- Use your registered accounts or the `admin` account configured in your `.env` file to log in.
- Data is now persistently saved in the MySQL database instead of the browser's local storage.
