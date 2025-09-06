using System;

namespace AdakStudio
{
    public partial class MasPage : System.Web.UI.MasterPage
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            ////if (LoginedUser.Id <= 0)
            ////{
            ////    Response.Redirect("Logout.aspx");
            ////}
            //string pageName = System.IO.Path.GetFileNameWithoutExtension(Page.AppRelativeVirtualPath);
            //if (LoginedUser.Role == DefaultDataIDs.Role_Secretary)
            //{
            //    //if (!(AdakDB.Db.ufn_CheckPermission(pageName + ".aspx", LoginedUser.Id) ?? false))
            //    //{
            //    //    Response.Redirect("Logout.aspx");
            //    //}
            //}
            //else if (LoginedUser.Role == DefaultDataIDs.Role_Family && pageName != "CustomerOrders")
            //{
            //    Response.Redirect("Logout.aspx");
            //}
            //else if (
            //            (
            //            LoginedUser.Role == DefaultDataIDs.Role_Designer ||
            //            LoginedUser.Role == DefaultDataIDs.Role_DesignSupervisor ||
            //            LoginedUser.Role == DefaultDataIDs.Role_Photographer
            //            ) && pageName != "RequestStatus"
            //        )
            //{
            //    Response.Redirect("Logout.aspx");
            //}
            ////else if (LoginedUser.Role != DefaultDataIDs.Role_Admin)
            ////{
            ////    Response.Redirect("Logout.aspx");
            ////}
        }
    }
}