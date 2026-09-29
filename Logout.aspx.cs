using System;

public partial class Logout : System.Web.UI.Page
{
    protected void Page_Load(object sender, EventArgs e)
    {
        Response.Cookies["Authorization"].Expires = DateTime.Now.AddYears(-14);
        //Response.Redirect("Login.aspx");
        Response.Redirect("Panels/Customer/CustomerLogin.aspx");
    }
}