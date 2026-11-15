using System;

namespace AdakStudio
{
    public partial class Settings : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            // Match the project's existing authentication + authorization policy.
            // Do not add new client-side-only permission checks here.
            // All setting read/write operations must be tenant-scoped and authorized on the API.
        }
    }
}
