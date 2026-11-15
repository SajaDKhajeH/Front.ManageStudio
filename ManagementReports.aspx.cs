using System;
using System.Text;
using System.Web.UI;

namespace AdakStudio
{
    /// <summary>
    /// Existing MasPage.Master is intentionally reused without modification.
    /// Report data/API authorization must be implemented in the existing application service layer.
    /// </summary>
    public partial class ManagementReports : Page
    {
        protected override void OnInit(EventArgs e)
        {
            // UTF-8 source: ASPX CodePage=65001 and UTF-8 BOM.
            // HTTP response charset is configured here. Do not also set
            // ResponseEncoding on the ASPX Page directive (parser conflict).
            Response.ContentEncoding = Encoding.UTF8;
            Response.Charset = "utf-8";
            base.OnInit(e);
        }

        protected void Page_Load(object sender, EventArgs e)
        {
            // No fabricated reports or changes to existing application APIs.
            // Keep report access and Excel export authorization on the server.
        }
    }
}
