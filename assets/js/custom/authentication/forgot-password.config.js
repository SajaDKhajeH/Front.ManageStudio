/*
 * Connect these routes to your EXISTING backend after confirming its contracts.
 * No recovery endpoints were present in the supplied Login.aspx/Login.aspx.cs.
 * DO NOT invent endpoints or expose database / SMS credentials in browser code.
 * The verifyAndSendTemporaryPassword endpoint MUST verify the OTP on the server,
 * invalidate it, rotate the account password securely and send a TEMPORARY one-time
 * password by SMS. Never retrieve or send a user's existing password.
 */
window.StudioPasswordRecoveryConfig = {
    requestCode: '',
    verifyAndSendTemporaryPassword: '',
    resendCooldownSeconds: 60
};
