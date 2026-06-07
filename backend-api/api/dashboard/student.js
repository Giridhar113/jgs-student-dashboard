import { methodNotAllowed, sendData, sendError, toDateOnly, wrapHandler } from '../../lib/api-utils.js';
import { requireRole } from '../../lib/auth.js';

function feePayload(fee) {
  if (!fee) return null;
  return {
    total: fee.amount,
    paid: fee.status === 'Paid' ? fee.amount : 0,
    due: fee.status === 'Paid' ? 0 : fee.amount,
    status: fee.status,
    breakdown: fee.breakdown,
    dueDate: fee.dueDate,
    receiptNo: fee.receiptNo
  };
}

export default wrapHandler(async function studentDashboard(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);

  const auth = await requireRole(req, res, ['student']);
  if (!auth) return;

  const { db, user } = auth;
  const student = await db.collection('students').findOne({ roll: user.roll });
  if (!student) return sendError(res, 404, 'Student record not found');

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const [attendance, marks, latestFee, notices, timetable] = await Promise.all([
    db.collection('attendance').find({ roll: user.roll }).sort({ subject: 1 }).toArray(),
    db.collection('marks').find({ roll: user.roll, semester: student.sem }).sort({ subject: 1 }).toArray(),
    db.collection('fees').find({ roll: user.roll }).sort({ createdAt: -1 }).limit(1).next(),
    db.collection('notices').find({
      $and: [
        { $or: [{ target: 'all' }, { target: 'students' }, { target: student.branch }] },
        { $or: [{ expiryDate: { $exists: false } }, { expiryDate: { $gte: toDateOnly() } }] }
      ]
    }).sort({ pinned: -1, priority: -1, date: -1 }).limit(5).toArray(),
    db.collection('timetable').find({ branch: student.branch, sem: student.sem, day: today }).sort({ period: 1 }).toArray()
  ]);

  return sendData(res, {
    student,
    attendance,
    marks,
    fees: feePayload(latestFee),
    notices,
    timetable
  });
});
