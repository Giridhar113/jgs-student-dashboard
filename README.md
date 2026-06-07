# JGS Student Dashboard

Student dashboard for the JGS College Website Management System.

This repository contains only the student-facing frontend used by students to view academic progress, attendance, assignments, exam schedules, leave applications, doubts, fees, library items, and hostel details.

## Project Scope

This repo is only for the student dashboard.

It does not include:

- Public website
- Admin dashboard
- Teacher dashboard
- Parent dashboard
- Shared backend API source code
- MongoDB credentials
- Local `.env` files

## Main Features

- Student login
- Student dashboard overview
- My Progress with charts
- Assignment submission
- Exam timetable
- Leave application
- Subject-wise doubt box
- Attendance and marks view
- Fee status
- Library issued books
- Hostel details
- Notices and events

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript
- Chart.js
- jsPDF

## Backend API

This dashboard connects to the shared backend API:

```text
jgs-shared-backend
```

Set the deployed backend URL in the dashboard config before production deployment.

## Deployment

This dashboard can be deployed on GitHub Pages, Vercel, Netlify, or any static hosting platform.

Recommended static deployment settings:

```text
Framework Preset: Other / Static
Build Command: None
Output Directory: .
```

## Entry Page

```text
index.html -> student-login.html
```

## Version

Current release: `v1.4`
