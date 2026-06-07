# JGS Student Portal Backend

JSON-only Vercel serverless backend for `jgs-system/student-portal`.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables:

```bash
MONGODB_URI=...
MONGODB_DB=jgs_portal
JWT_SECRET=...
```

3. Seed MongoDB Atlas:

```bash
npm run seed
```

Seeded demo login:

- Roll: `JGS/CSE/2024/048`
- Mobile: `9820001101`
- Email: `priya.sharma@jgs.edu.in`
- Password/PIN: `1248`

## Key Routes

- `GET /api/health`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/dashboard/student`
- `GET /api/student/attendance`
- `GET /api/student/marks`
- `GET /api/student/fees`
- `POST /api/student/payment`
- `GET /api/student/notices`
- `GET /api/student/id-card`
- `GET /api/student/hall-ticket`
- `POST /api/messages`
