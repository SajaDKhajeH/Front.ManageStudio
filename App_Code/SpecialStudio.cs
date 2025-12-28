using System;
using System.Threading.Tasks;
using System.Web;
using System.Web.Caching;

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
            string hostName = HttpContext.Current.Request.Url.Host;
            string key = $"{hostName}-studioName";

            var val = HttpRuntime.Cache[key] as string;
            if (val != null)
                return val;

            var origin = $"https://{hostName}";
            var route = "/Setting/StudioName";

            var studioName = Task.Run(async () => await MyHttpClient
                      .WithOrigin(origin)
                      .GetRawAsync(route)
                  ).Result;

            HttpRuntime.Cache.Insert(key, studioName, null,
                DateTime.Now.AddMinutes(1),
                Cache.NoSlidingExpiration);

            return studioName;
        }
    }
    public static EnamadModel Enamad
    {
        get
        {
            string hostName = HttpContext.Current.Request.Url.Host;
            string key = $"{hostName}-enamad";
           
            var val = HttpRuntime.Cache[key] as EnamadModel;
            if (val != null)
                return val;

            var origin = $"https://{hostName}";
            var route = "/Setting/Enamad";

            var enamad = Task.Run(async () => await MyHttpClient
                      .WithOrigin(origin)
                      .GetRawAsync<EnamadDto>(route)
                  ).Result;

            var model = new EnamadModel(enamad);

            HttpRuntime.Cache.Insert(key, model, null,
               DateTime.Now.AddMinutes(1),
               Cache.NoSlidingExpiration);

            return model;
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