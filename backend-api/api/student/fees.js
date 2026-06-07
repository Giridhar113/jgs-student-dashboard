import { methodNotAllowed, sendData, wrapHandler } from '../../lib/api-utils.js';
import { requireRole } from '../../lib/auth.js';

export default wrapHandler(async function fees(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);

  const auth = await requireRole(req, res, ['student']);
  if (!auth) return;

  const history = await auth.db.collection('payments').find({ roll: auth.user.roll }).sort({ createdAt: -1 }).toArray();
  const currentFee = await auth.db.collection('fees').find({ roll: auth.user.roll }).sort({ createdAt: -1 }).limit(1).next();

  return sendData(res, {
    currentFee,
    history,
    nextDueDate: currentFee?.dueDate || null
  });
});
