# ICHgram

ICHgram is a full-stack social networking application developed
as a final project for the Web Development course at IT Career Hub.

Users can share photos, create posts, interact with other users
and communicate in real time.

## Live Demo

https://15.134.215.233

The application is deployed on AWS EC2 using Docker Compose,
Nginx and HTTPS with Let's Encrypt.

## Features

- User registration, login and logout
- User profile editing and avatar upload
- Creating, editing and deleting posts
- Likes and comments
- User search and Explore page
- Following and unfollowing users
- Notifications
- Real-time messaging
- Switching between accounts
- Password recovery
- Responsive design
- Custom 404 page

## Technologies

- Frontend: React, JavaScript, Redux Toolkit, React Router, SCSS, Vite
- Backend: Node.js, Express, TypeScript
- Database: MongoDB, Mongoose
- Authentication: JWT, bcrypt
- Real-time messaging: Socket.IO
- Image storage: AWS S3
- Email: Nodemailer, Mailpit
- Infrastructure: Docker, Docker Compose, Nginx

## How to Run

1. Clone the repository:

```bash
git clone https://github.com/elizaveta-tiuleneva/ichgram-final-project.git
cd ichgram-final-project
```

2. Create `backend/.env` based on `backend/.env.example`
   and configure the JWT secret and AWS S3 credentials.

3. Start the application:

```bash
docker compose up -d --build --wait
```

4. Open http://localhost:5173 in your browser.

To stop the application:

```bash
docker compose down
```

## Testing

- Manual functional testing
- Responsive design testing
- Frontend ESLint and production build
- Backend TypeScript build
- Dependency audit

Password recovery was tested locally using Mailpit.
Real email delivery requires an external SMTP provider.

## Author

Elizaveta Tiuleneva

IT Career Hub, 2026
