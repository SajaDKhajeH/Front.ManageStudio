using System;

namespace AdakStudio
{
    public partial class ManageCheque : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            // Data access is performed by the existing authenticated API layer.
            // Authorization MUST be enforced by the cheque API, not solely here.
        }
    }
}
