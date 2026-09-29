using System;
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
 
             if (name.StartsWith("www."))
                 name = name.Replace("www.", "");
 
             return $"/Files/{name}/Logo/logo.png";
         }
     }
     public static string StudioName
     {
         get
         {
             string studioName = "";
             try
             {
                 string hostName = HttpContext.Current.Request.Url.Host;
                 string key = $"{hostName}-studioName";
 
                 var val = HttpRuntime.Cache[key] as string;
                 if (val != null)
                     return val;
 
                 var origin = $"https://{hostName}";
                 var route = "/Setting/StudioName";
 
                 studioName = MyHttpClient
                          .WithOrigin(origin)
                          .GetRawSync(route);
 
                 HttpRuntime.Cache.Insert(key, studioName ?? "", null,
                     DateTime.Now.AddMinutes(30),
                     Cache.NoSlidingExpiration);
             }
             catch
             {
             }
             return studioName;
         }
     }
     public static EnamadModel Enamad
     {
         get
         {
             try
             {
                 string hostName = HttpContext.Current.Request.Url.Host;
                 string key = $"{hostName}-enamad";
 
                 var val = HttpRuntime.Cache[key] as EnamadModel;
                 if (val != null)
                     return val;
 
                 var origin = $"https://{hostName}";
                 var route = "/Setting/Enamad";
 
                 var enamad = MyHttpClient
                           .WithOrigin(origin)
                           .GetRawSync<EnamadDto>(route);
 
                 var model = new EnamadModel(enamad);
 
                 HttpRuntime.Cache.Insert(key, model, null,
                    DateTime.Now.AddMinutes(30),
                    Cache.NoSlidingExpiration);
 
                 return model;
             }
             catch
             {
                 return new EnamadModel();
             }
         }
     }
    public static string FilesDirectory
    {
        get
        {
            string name = HttpContext.Current.Request.Url.Host;

            if (string.IsNullOrEmpty(name))
                name = "unknown";

            if (name.StartsWith("www."))
                name = name.Replace("www.", "");

            return $"Files/{name}/";
        }
    }
}
