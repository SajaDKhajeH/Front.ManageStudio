/*
 * Staff password recovery routes (Studio.Api AuthenticationController, anonymous + auth rate-limited).
 * - requestCode:        POST { mobile }        → SMS a 6-digit code if the number belongs to an active staff user
 *                       (same answer for unknown numbers; per-mobile throttle 30/60/90 s, then a 2 h block).
 * - verifyAndSendTemporaryPassword: POST { mobile, code } → redeems the code (5 attempts, 120 s lifetime), rotates the
 *                       password and SMSes a temporary one together with the user name.
 *                       When Session/Options says passwordRecovery, the same route takes { mobile, code, newPassword },
 *                       saves it and sends nothing.
 * Both return the Result envelope { success, message, data, errorType }.
 * Routes must stay relative; they are resolved against `baseUrl` from Login.aspx.
 */
window.StudioPasswordRecoveryConfig = {
    requestCode: '/Authentication/SendResetPasswordOTP',
    verifyAndSendTemporaryPassword: '/Authentication/ResetPasswordByOTP',
    resendCooldownSeconds: 30,
    codeLifetimeSeconds: 120 // OtpPolicy.LifetimeSeconds in the API
};
