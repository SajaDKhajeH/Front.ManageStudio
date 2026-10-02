using System;


namespace AdakStudio.Panels.Customer
{
    public partial class CustomerLogin : System.Web.UI.Page
    {
        private Enamad enamadInfo;
        protected Enamad EnamadInfo
        {
            get
            {
                if (enamadInfo != null)
                    return enamadInfo;
                enamadInfo = new Enamad()
                {
                     Title = "سامانه مدیریت آتلیه",
                     MetaTag = ""
                };
                return enamadInfo;
            }
        }
        protected void Page_Load(object sender, EventArgs e)
        {
        }
        public class Enamad
        {
            public string MetaTag { get; set; }
            public string Title { get; set; }
        }
    }
}