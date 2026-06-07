import { methodNotAllowed, sendData, sendError, wrapHandler } from '../../lib/api-utils.js';
import { requireRole } from '../../lib/auth.js';

export default wrapHandler(async function hallTicket(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);

  const auth = await requireRole(req, res, ['student']);
  if (!auth) return;

  const student = await auth.db.collection('students').findOne({ roll: auth.user.roll });
  if (!student) return sendError(res, 404, 'Student record not found');

  const marks = await auth.db.collection('marks').find({ roll: auth.user.roll, semester: student.sem }).sort({ subject: 1 }).toArray();
  const subjects = marks.map((item, index) => ({
    subject: item.subject,
    date: `2026-06-${String(12 + index).padStart(2, '0')}`,
    time: '10:00 AM - 01:00 PM'
  }));

  return sendData(res, {
    student,
    exam: {
      name: `${student.sem} University Examination`,
      centre: 'JGS Campus, Andheri East',
      hall: 'B-204',
      seatNo: 'S3-048'
    },
    subjects,
    qrValue: `JGS-HALL:${student.roll}:${student.sem}`,
    instructions: [
      'Carry student ID card and hall ticket.',
      'Report 30 minutes before exam time.',
      'Mobile phones are not permitted in the examination hall.'
    ]
  });
});
