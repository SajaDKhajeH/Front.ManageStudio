/* Shared canned API answers for render-check.js / dump-page.js. Only shapes, no real data. */
'use strict';
module.exports = function mock(url, method) {
  const p = new URL(url).pathname.toLowerCase();
  if (method !== 'GET') return { success: true, message: '', data: null };
  if (/getmenus|permission/.test(p)) return [];
  if (/\/help\//.test(p)) return { success: false, message: 'mock' };
  if (/loyaltyclubenabled|surveyenabled/.test(p)) return true;
  if (/surveysetting\/get/.test(p)) return { success: true, data: { enabled: true, deliveryPolicy: 1, lowThreshold: 2, autoFollowup: true, followupAssigneeUserId: null, followupWithinHours: 4, reminder: true, reminderHours: 48, expiryDays: 14, consentRequired: true, smsInitialText: '', smsReminderText: '' } };
  if (/surveyworkspace\/get/.test(p)) return { success: true, data: { invitations: [], answers: [], followups: [], sms: [], projects: [] } };
  if (/session\/options/.test(p)) return { success: true, data: {} };
  return { success: true, data: [], items: [], totalCount: 0, hasNextPage: false, hasPreviousPage: false, pageIndex: 0, pageSize: 10, totalPages: 0 };
};