import { methodNotAllowed, sendData, sendError, wrapHandler } from '../../lib/api-utils.js';
import { requireRole } from '../../lib/auth.js';

export default wrapHandler(async function marks(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);

  const auth = await requireRole(req, res, ['student']);
  if (!auth) return;

  const semester = req.query.semester || auth.user.sem?.replace(/\D/g, '') || '3';
  const subjects = await auth.db.collection('marks').find({
    roll: auth.user.roll,
    semester: `Semester ${semester}`
  }).sort({ subject: 1 }).toArray();

  if (!subjects.length) return sendError(res, 404, 'Marks records not found');

  return sendData(res, {
    semester,
    cgpa: 7.8,
    rank: 12,
    result: subjects.every((subject) => subject.status === 'Pass') ? 'Pass' : 'Review',
    subjects
  });
});
