using System;
using System.Web.UI;

namespace AdakStudio
{
    // Independent preview/testing page. Actual printing continues at
    // ManageInvoice.aspx/PrintInvoice so no existing backend endpoint is changed.
    public partial class ManageInvoice : Page
    {
        protected void Page_Load(object sender, EventArgs e) { }
    }
}
