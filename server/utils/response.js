export function sendSuccess(res, data, statusCode = 200) {
  return res.status(statusCode).json({ ok: true, data });
}

export function sendNotImplemented(res, phaseMessage) {
  return res.status(501).json({
    ok: false,
    message: phaseMessage,
  });
}
