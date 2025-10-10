using System.Threading.Tasks;
using System.Web;

/// <summary>
/// Summary description for Settings
/// </summary>
public class Settings
{
    
    public static string StudioName
    {
        get
        {
            return "";
            //string jwtToken = HttpContext.Current.Request.Headers["X-CSRF-Token"];
            //string origin = $"https://{HttpContext.Current.Request.Url.Host}";

            //string route = "/Tenant/GetTenantInfoForReport";
            //var studioRes =
            //    Task.Run(async () => await MyHttpClient
            //        .WithOrigin(origin)
            //        .WithToken(jwtToken)
            //        .GetAsync<GetTenantInfoForReport>(route)
            //    ).Result;

            //return studioRes.Data?.Title;
        }
    }
    public static string Website_Url
    {
        get
        {
            return "not implemmented";
        }
    }
    public static string Path_SaveReports
    {
        get
        {
            return "not implemmented";
        }
    }

    public static string TextAfterPrice { get; set; }
}