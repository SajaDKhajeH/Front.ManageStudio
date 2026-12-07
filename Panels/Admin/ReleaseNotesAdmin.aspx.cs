using System;
using System.Text;

namespace AdakStudio.Admin
{
    public partial class ReleaseNotesAdmin : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            // Force the HTTP response to UTF-8 so Persian text is not decoded
            // using a legacy code page configured at the application level.
            Response.ContentType = "text/html";
            Response.ContentEncoding = new UTF8Encoding(false);
            Response.Charset = "utf-8";
        }
    }
}
