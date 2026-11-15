using System;
using System.Web.UI;

// This class is deliberately independent of Dashboard.aspx.cs.
// Shared master-page APIs and role authorization remain unchanged.
public partial class Dashboard : Page
{
    protected void Page_Load(object sender, EventArgs e)
    {
        // There are no server-side mutations in this page.
    }
}
