import { assertOwnRoll, requireRole } from '../../lib/auth.js';
import { methodNotAllowed, parseBody, sendData, sendError, wrapHandler } from '../../lib/api-utils.js';

export default wrapHandler(async function payment(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);

  const auth = await requireRole(req, res, ['student', 'parent']);
  if (!auth) return;

  const body = parseBody(req);
  if (!body.amount || !body.mode) {
    return sendError(res, 400, 'Amount and mode are required');
  }

  if (!assertOwnRoll(auth.user, body.roll)) {
    return sendError(res, 401, 'Unauthorized');
  }

  const paymentCount = await auth.db.collection('payments').countDocuments({ createdAt: { $gte: new Date('2026-01-01') } });
  const receiptNo = `JGS/FEE/2026/${String(paymentCount + 1).padStart(4, '0')}`;
  const paymentRecord = {
    roll: auth.user.roll,
    sem: body.sem || auth.user.sem,
    amount: Number(body.amount),
    provider: body.provider || 'manual',
    transactionId: body.transactionId || `TXN${Date.now()}`,
    mode: body.mode,
    receiptNo,
    createdAt: new Date()
  };

  await auth.db.collection('payments').insertOne(paymentRecord);
  await auth.db.collection('fees').updateOne(
    { roll: auth.user.roll, sem: paymentRecord.sem },
    {
      $set: {
        status: 'Paid',
        paidOn: new Date(),
        receiptNo,
        mode: paymentRecord.mode,
        transactionId: paymentRecord.transactionId
      }
    }
  );

  return sendData(res, { payment: paymentRecord }, 201);
});
