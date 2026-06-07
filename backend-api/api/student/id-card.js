import { methodNotAllowed, sendData, sendError, wrapHandler } from '../../lib/api-utils.js';
import { requireRole } from '../../lib/auth.js';

export default wrapHandler(async function idCard(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);

  const auth = await requireRole(req, res, ['student']);
  if (!auth) return;

  const student = await auth.db.collection('students').findOne({ roll: auth.user.roll });
  if (!student) return sendError(res, 404, 'Student record not found');

  return sendData(res, {
    institution: {
      name: 'JGS Group of Institutes',
      location: 'Andheri East, Mumbai',
      affiliation: 'Affiliated to University of Mumbai',
      approval: 'AICTE Approved'
    },
    student,
    qrValue: `JGS-ID:${student.roll}`,
    validUntil: '2026-05-31'
  });
});
