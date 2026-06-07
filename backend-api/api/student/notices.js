import { methodNotAllowed, sendData, sendError, toDateOnly, wrapHandler } from '../../lib/api-utils.js';
import { requireRole } from '../../lib/auth.js';

export default wrapHandler(async function notices(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);

  const auth = await requireRole(req, res, ['student']);
  if (!auth) return;

  const student = await auth.db.collection('students').findOne({ roll: auth.user.roll });
  if (!student) return sendError(res, 404, 'Student record not found');

  const data = await auth.db.collection('notices').find({
    $and: [
      { $or: [{ target: 'all' }, { target: 'students' }, { target: student.branch }] },
      { $or: [{ expiryDate: { $exists: false } }, { expiryDate: { $gte: toDateOnly() } }] }
    ]
  }).sort({ pinned: -1, priority: -1, date: -1 }).toArray();

  return sendData(res, { notices: data });
});
