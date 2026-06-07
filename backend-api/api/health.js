import { getDatabaseName } from '../lib/mongodb.js';
import { methodNotAllowed, sendData, wrapHandler } from '../lib/api-utils.js';

export default wrapHandler(async function health(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);

  return sendData(res, {
    ok: true,
    service: 'JGS College ERP API',
    database: getDatabaseName()
  });
});
