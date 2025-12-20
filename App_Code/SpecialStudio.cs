using System.Threading.Tasks;
using System.Web;
using System.Web.Routing;

public class SpecialStudio
{
    public static string Logo
    {
        get
        {
            string name = HttpContext.Current.Request.Url.Host;
            if (string.IsNullOrEmpty(name))
                name = "unknown";
            return $"/Files/{name}/Logo/logo.png";
        }
    }
    public static string StudioName
    {
        get
        {
            var origin = $"https://{HttpContext.Current.Request.Url.Host}";
            var route = "/Setting/StudioName";

            return Task.Run(async () => await MyHttpClient
                      .WithOrigin(origin)
                      .GetRawAsync(route)
                  ).Result;
        }
    }
    public static string FilesDirectory
    {
        get
        {
            string name = HttpContext.Current.Request.Url.Host;
            if (string.IsNullOrEmpty(name))
                name = "unknown";
            return $"Files/{name}/";
        }
    }
}