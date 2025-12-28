using System;
using System.Text;
using System.Web.Services;


namespace AdakStudio
{
    public partial class Login : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
        }
        [WebMethod]
        public static dynamic RegenerateCaptchaImage()
        {
            var ak = Captcha.CreateAuthKey();
            return new { ak_ID = ak.ID.ToCodeNumber(), src = ak.CaptchaImage };
        }
        public string CaptchaImage()
        {
            var ak = Captcha.CreateAuthKey();

            var sb = new StringBuilder();
            sb.Append(@"<img id=""captcha59"" class=""border mb-1"" ak_ID=""");
            sb.Append(ak.ID.ToCodeNumber());
            sb.Append(@""" src=""");
            sb.Append(ak.CaptchaImage);
            sb.Append(@""" />");
            return sb.ToString();
        }
    }
}