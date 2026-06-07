import bcrypt from 'bcryptjs';
import { MongoClient } from 'mongodb';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function loadDotEnv() {
  const envPath = join(process.cwd(), '.env');
  if (!existsSync(envPath)) return;

  const lines = readFileSync(envPath, 'utf8').split(/\r?\n/);
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const equalIndex = trimmed.indexOf('=');
    if (equalIndex === -1) return;
    const key = trimmed.slice(0, equalIndex).trim();
    const value = trimmed.slice(equalIndex + 1).trim().replace(/^["']|["']$/g, '');
    if (key && !process.env[key]) process.env[key] = value;
  });
}

loadDotEnv();

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'jgs_portal';

if (!uri) {
  console.error('MONGODB_URI is required');
  process.exit(1);
}

const departments = [
  { branch: 'B.Tech CSE', code: 'CSE' },
  { branch: 'B.Tech AI & ML', code: 'AIML' },
  { branch: 'B.Tech ECE', code: 'ECE' },
  { branch: 'B.Tech EEE', code: 'EEE' },
  { branch: 'B.Tech Mechanical', code: 'MECH' },
  { branch: 'B.Tech Civil', code: 'CIVIL' },
  { branch: 'Intermediate Science', code: 'ISCI' },
  { branch: 'Intermediate Commerce', code: 'ICOM' },
  { branch: 'School Class 10', code: 'CLS10' }
];
const batches = [2024, 2025, 2026];
const firstNames = ['Aarav', 'Aditi', 'Anaya', 'Arjun', 'Diya', 'Ishan', 'Kabir', 'Meera', 'Neha', 'Rohan', 'Saanvi', 'Vivaan'];
const lastNames = ['Shah', 'Patel', 'Iyer', 'Nair', 'Khan', 'Mehta', 'Rao', 'Joshi', 'Fernandes', 'Desai'];
const now = new Date();

function pick(list, index) {
  return list[index % list.length];
}

function academicLevel(branch, year) {
  if (branch.startsWith('B.Tech')) {
    const semesterMap = { 2024: 'Semester 5', 2025: 'Semester 3', 2026: 'Semester 1' };
    return semesterMap[year] || 'Semester 1';
  }
  if (branch === 'Intermediate Science' || branch === 'Intermediate Commerce') {
    return year === 2024 ? 'Intermediate Year 2' : 'Intermediate Year 1';
  }
  return 'Class 10';
}

function sequenceNumberFor(group, localIndex) {
  if (group.code === 'ECE' && group.year === 2026) {
    return localIndex + 61;
  }
  return localIndex;
}

function buildStudents() {
  const students = [];
  const groupTargets = new Map();
  const groups = departments.flatMap((department) => batches.map((year) => ({ ...department, year })));

  groups.forEach((group, index) => {
    const target = index < 6 ? 47 : 46;
    groupTargets.set(`${group.code}-${group.year}`, target);
  });

  students.push({
    name: 'Priya Sharma',
    roll: 'JGS/CSE/2024/048',
    branch: 'B.Tech CSE',
    sem: 'Semester 3',
    status: 'active',
    attendance: 79.4,
    cgpa: 7.8,
    parentName: 'Rajesh Sharma',
    address: 'Andheri East, Mumbai',
    admissionYear: 2024,
    bloodGroup: 'B+',
    photoUrl: '',
    createdAt: now
  });

  let globalIndex = 1;
  groups.forEach((group) => {
    const groupKey = `${group.code}-${group.year}`;
    const target = groupTargets.get(groupKey);
    const alreadySeeded = group.code === 'CSE' && group.year === 2024 ? 1 : 0;
    const recordsToCreate = target - alreadySeeded;

    for (let localIndex = 1; localIndex <= recordsToCreate; localIndex += 1) {
      const sequence = String(sequenceNumberFor(group, localIndex)).padStart(3, '0');
      students.push({
        name: `${pick(firstNames, globalIndex)} ${pick(lastNames, globalIndex)}`,
        roll: `JGS/${group.code}/${group.year}/${sequence}`,
        branch: group.branch,
        sem: academicLevel(group.branch, group.year),
        status: 'active',
        attendance: Number((72 + (globalIndex % 25) + (globalIndex % 10) / 10).toFixed(1)),
        cgpa: Number((6.1 + (globalIndex % 30) / 10).toFixed(1)),
        parentName: `${pick(firstNames, globalIndex + 3)} ${pick(lastNames, globalIndex + 5)}`,
        address: 'Mumbai, Maharashtra',
        admissionYear: group.year,
        bloodGroup: pick(['A+', 'B+', 'O+', 'AB+', 'A-', 'B-'], globalIndex),
        photoUrl: '',
        createdAt: now
      });
      globalIndex += 1;
    }
  });

  if (students.length !== 1248) {
    throw new Error(`Expected 1248 students, generated ${students.length}`);
  }

  const duplicateRolls = students
    .map((student) => student.roll)
    .filter((roll, index, rolls) => rolls.indexOf(roll) !== index);

  if (duplicateRolls.length) {
    throw new Error(`Duplicate roll numbers generated: ${duplicateRolls.join(', ')}`);
  }

  departments.forEach((department) => {
    const hasDepartment = students.some((student) => student.branch === department.branch);
    if (!hasDepartment) {
      throw new Error(`No students generated for ${department.branch}`);
    }
  });

  batches.forEach((year) => {
    const hasBatch = students.some((student) => student.admissionYear === year);
    if (!hasBatch) {
      throw new Error(`No students generated for ${year}`);
    }
  });

  return students;
}

function studentDistributionSummary(students) {
  return departments.map((department) => {
    const count = students.filter((student) => student.branch === department.branch).length;
    const byBatch = batches
      .map((year) => `${year}: ${students.filter((student) => student.branch === department.branch && student.admissionYear === year).length}`)
      .join(', ');
    return `${department.branch} (${department.code}) - ${count} students [${byBatch}]`;
  }).join('\n');
}

function loginIdentityForStudent(student, index) {
  if (student.roll === 'JGS/CSE/2024/048') {
    return {
      email: 'priya.sharma@jgs.edu.in',
      mobile: '9820001101'
    };
  }

  const [code, year, sequence] = student.roll.split('/').slice(1);
  const slug = student.name.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/(^\.|\.$)/g, '');
  return {
    email: `${slug}.${code.toLowerCase()}.${year}.${sequence}@jgs.edu.in`,
    mobile: String(9820000000 + index).padStart(10, '0')
  };
}

const attendance = [
  { roll: 'JGS/CSE/2024/048', subject: 'Data Structures', total: 42, present: 33, absent: 9, percent: 78.6, status: 'Warning', updatedAt: now },
  { roll: 'JGS/CSE/2024/048', subject: 'Digital Logic', total: 40, present: 34, absent: 6, percent: 85.0, status: 'Good', updatedAt: now },
  { roll: 'JGS/CSE/2024/048', subject: 'Database Systems', total: 38, present: 29, absent: 9, percent: 76.3, status: 'Warning', updatedAt: now },
  { roll: 'JGS/CSE/2024/048', subject: 'Mathematics III', total: 44, present: 36, absent: 8, percent: 81.8, status: 'Good', updatedAt: now }
];

const marksBySemester = {
  'Semester 1': ['Engineering Mathematics I', 'Engineering Physics', 'Basic Electrical Engineering', 'Programming in C', 'Engineering Graphics'],
  'Semester 2': ['Engineering Mathematics II', 'Engineering Chemistry', 'Basic Electronics', 'Object Oriented Programming', 'Workshop Practice'],
  'Semester 3': ['Data Structures', 'Digital Logic', 'Database Systems', 'Mathematics III', 'Computer Organization'],
  'Semester 4': ['Analysis of Algorithms', 'Operating Systems', 'Computer Networks', 'Software Engineering', 'Microprocessors'],
  'Semester 5': ['Theory of Computation', 'Web Technologies', 'Machine Learning', 'Information Security', 'Data Warehousing'],
  'Semester 6': ['Artificial Intelligence', 'Cloud Computing', 'Compiler Design', 'Mobile Application Development', 'Internet of Things'],
  'Semester 7': ['Big Data Analytics', 'Blockchain Technology', 'DevOps Engineering', 'Natural Language Processing', 'Project Phase I'],
  'Semester 8': ['Deep Learning', 'Cyber Security', 'Entrepreneurship Management', 'Professional Ethics', 'Project Phase II']
};

const marks = Object.entries(marksBySemester).flatMap(([semester, subjects], semIndex) => subjects.map((subject, subjectIndex) => {
  const total = 62 + semIndex * 2 + subjectIndex * 3;
  return {
    roll: 'JGS/CSE/2024/048',
    semester,
    subject,
    internal: 26 + ((semIndex + subjectIndex) % 10),
    midterm: 34 + ((semIndex * 2 + subjectIndex) % 12),
    assignment: 8 + (subjectIndex % 3),
    lab: subject.includes('Mathematics') || subject.includes('Ethics') || subject.includes('Entrepreneurship') ? 0 : 12 + (subjectIndex % 4),
    total,
    grade: total >= 85 ? 'O' : total >= 76 ? 'A+' : total >= 70 ? 'A' : total >= 63 ? 'B+' : 'B',
    status: 'Pass',
    updatedAt: now
  };
}));

const fees = [{
  roll: 'JGS/CSE/2024/048',
  sem: 'Semester 3',
  amount: 84500,
  breakdown: { tuition: 62000, lab: 9000, library: 3500, exam: 6000, other: 4000 },
  status: 'Paid',
  dueDate: '2026-05-30',
  paidOn: new Date('2026-05-18T10:30:00Z'),
  receiptNo: 'JGS/FEE/2026/0001',
  mode: 'UPI',
  transactionId: 'TXNPRIYA2026',
  createdAt: now
}];

const notices = [
  { title: 'Hall ticket download opens for Semester 3', body: 'Students may download hall tickets after fee and attendance verification.', category: 'Exam', target: 'students', branch: 'B.Tech CSE', priority: 'urgent', pinned: true, date: '2026-05-29', expiryDate: '2026-06-30', readBy: [] },
  { title: 'Library clearance window for fee-paid students', body: 'Collect library clearance from the circulation desk.', category: 'General', target: 'students', branch: 'all', priority: 'normal', pinned: false, date: '2026-05-28', expiryDate: '2026-06-15', readBy: [] },
  { title: 'Placement readiness workshop registration', body: 'Register for aptitude and resume preparation sessions.', category: 'Placement', target: 'students', branch: 'all', priority: 'normal', pinned: false, date: '2026-05-25', expiryDate: '2026-06-20', readBy: [] },
  { title: 'Semester fee receipt verification notice', body: 'Verify receipts with the accounts office by Friday.', category: 'Fee', target: 'students', branch: 'all', priority: 'high', pinned: false, date: '2026-05-22', expiryDate: '2026-06-10', readBy: [] }
];

const timetable = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].flatMap((day) => [
  { branch: 'B.Tech CSE', sem: 'Semester 3', day, period: 1, subject: 'Data Structures', time: '09:00 - 09:50', room: 'CSE-203', faculty: 'Prof. Meera Nair' },
  { branch: 'B.Tech CSE', sem: 'Semester 3', day, period: 2, subject: 'Digital Logic', time: '10:00 - 10:50', room: 'CSE-204', faculty: 'Prof. Arvind Rao' },
  { branch: 'B.Tech CSE', sem: 'Semester 3', day, period: 3, subject: 'Database Systems', time: '11:10 - 12:00', room: 'Lab 2', faculty: 'Prof. Sana Khan' },
  { branch: 'B.Tech CSE', sem: 'Semester 3', day, period: 4, subject: 'Mathematics III', time: '12:00 - 12:50', room: 'CSE-201', faculty: 'Prof. Vikram Iyer' }
]);

const messages = [{
  fromRole: 'student',
  fromUserId: 'JGS/CSE/2024/048',
  fromName: 'Priya Sharma',
  toRole: 'faculty',
  toUserId: 'FAC-CSE-001',
  subject: 'Attendance guidance',
  message: 'Please advise how many extra classes are required for eligibility.',
  status: 'sent',
  read: false,
  createdAt: now
}];

const payments = [{
  roll: 'JGS/CSE/2024/048',
  sem: 'Semester 3',
  amount: 84500,
  provider: 'UPI',
  transactionId: 'TXNPRIYA2026',
  mode: 'UPI',
  receiptNo: 'JGS/FEE/2026/0001',
  createdAt: new Date('2026-05-18T10:30:00Z')
}];

const client = new MongoClient(uri);
await client.connect();
const db = client.db(dbName);

await Promise.all([
  db.collection('users').deleteMany({}),
  db.collection('students').deleteMany({}),
  db.collection('attendance').deleteMany({}),
  db.collection('marks').deleteMany({}),
  db.collection('fees').deleteMany({}),
  db.collection('notices').deleteMany({}),
  db.collection('timetable').deleteMany({}),
  db.collection('messages').deleteMany({}),
  db.collection('payments').deleteMany({}),
  db.collection('login_logs').deleteMany({})
]);

const students = buildStudents();
const passwordHash = await bcrypt.hash('1248', 12);
const users = students.map((student, index) => {
  const identity = loginIdentityForStudent(student, index + 1);
  return {
    name: student.name,
    email: identity.email,
    mobile: identity.mobile,
    passwordHash,
    role: 'student',
    userId: student.roll,
    roll: student.roll,
    branch: student.branch,
    sem: student.sem,
    createdAt: now,
    status: student.status
  };
});

await Promise.all([
  db.collection('students').insertMany(students),
  db.collection('users').insertMany(users),
  db.collection('attendance').insertMany(attendance),
  db.collection('marks').insertMany(marks),
  db.collection('fees').insertMany(fees),
  db.collection('notices').insertMany(notices),
  db.collection('timetable').insertMany(timetable),
  db.collection('messages').insertMany(messages),
  db.collection('payments').insertMany(payments)
]);

await Promise.all([
  db.collection('users').createIndex({ email: 1 }, { unique: true, sparse: true }),
  db.collection('users').createIndex({ mobile: 1 }, { unique: true, sparse: true }),
  db.collection('users').createIndex({ roll: 1 }, { unique: true, sparse: true }),
  db.collection('students').createIndex({ roll: 1 }, { unique: true }),
  db.collection('attendance').createIndex({ roll: 1, subject: 1 }),
  db.collection('marks').createIndex({ roll: 1, semester: 1 }),
  db.collection('fees').createIndex({ roll: 1, sem: 1 }),
  db.collection('payments').createIndex({ roll: 1, createdAt: -1 }),
  db.collection('notices').createIndex({ target: 1, branch: 1, pinned: -1, priority: -1, date: -1 }),
  db.collection('timetable').createIndex({ branch: 1, sem: 1, day: 1, period: 1 })
]);

await client.close();

console.log(`Seeded ${students.length} students and ${users.length} student users into ${dbName}`);
console.log('Seeded password for all student users: 1248');
console.log(studentDistributionSummary(students));
