import { methodNotAllowed, sendData, sendError, wrapHandler } from '../../lib/api-utils.js';
import { requireRole } from '../../lib/auth.js';

export default wrapHandler(async function attendance(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);

  const auth = await requireRole(req, res, ['student']);
  if (!auth) return;

  const { db, user } = auth;
  const subjects = await db.collection('attendance').find({ roll: user.roll }).sort({ subject: 1 }).toArray();
  if (!subjects.length) return sendError(res, 404, 'Attendance records not found');

  const totals = subjects.reduce((acc, item) => {
    acc.total += item.total;
    acc.present += item.present;
    acc.absent += item.absent;
    return acc;
  }, { total: 0, present: 0, absent: 0 });
  const overall = Number(((totals.present / totals.total) * 100).toFixed(1));
  const requiredForEligibility = overall >= 80
    ? 0
    : Math.ceil((0.8 * totals.total - totals.present) / 0.2);

  const calendar = Array.from({ length: 30 }, (_, index) => {
    const day = index + 1;
    return {
      date: `${req.query.month || '2026-05'}-${String(day).padStart(2, '0')}`,
      status: [6, 7, 13, 14, 21, 28].includes(day) ? 'holiday' : [3, 11, 19, 25].includes(day) ? 'absent' : 'present'
    };
  });

  return sendData(res, {
    summary: {
      overall,
      presentDays: totals.present,
      absentDays: totals.absent,
      workingDays: totals.total,
      requiredForEligibility
    },
    subjects,
    calendar
  });
});
