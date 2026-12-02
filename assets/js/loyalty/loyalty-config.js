/* Loyalty club runtime config. demo:false = every page talks to the Studio API (/Loyalty/*, /Setting/LoyaltyClubEnabled).
   Visibility in the browser is not authorization: the backend enforces tenant, role and the club on/off switch. */
window.StudioLoyaltyConfig = Object.assign({
 demo:false, showExistingPageLinks:true, apiBase:'',
 permissions:{manageCampaigns:true,adjustBalances:true},appVersion:'3.0.0'
},window.StudioLoyaltyConfig||{});
