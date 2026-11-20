using System;
using System.Configuration;
using System.Linq;
using System.Text.RegularExpressions;
using System.Web;
using System.Web.Caching;

public class SpecialStudio
{
    // FE-MED-04: header lookups run synchronously on every page render, so they are bounded and failures are cached briefly.
    private const int SuccessCacheMinutes = 30;
    private const int FailureCacheMinutes = 2;
    private const int HeaderCallTimeoutSeconds = 5;

    private static readonly Regex HostShape = new Regex(@"^[a-z0-9]([a-z0-9.\-]{0,251}[a-z0-9])?$", RegexOptions.IgnoreCase | RegexOptions.Compiled);

    // appSettings "AllowedHosts": comma-separated tenant hosts, optional leading "*." wildcard (e.g. "studio.ir,*.studio.ir").
    private static readonly string[] ConfiguredHosts = (ConfigurationManager.AppSettings["AllowedHosts"] ?? "")
        .Split(new[] { ',', ';' }, StringSplitOptions.RemoveEmptyEntries)
        .Select(h => h.Trim().ToLowerInvariant())
        .Where(h => h.Length > 0)
        .ToArray();

    /// <summary>
    /// The request host is client-controlled (Host header) and becomes the API Origin used for tenant resolution, so only
    /// configured hosts are accepted. Without AllowedHosts the host must at least be a plain DNS name (compatibility
    /// fallback for servers whose hand-maintained web.config has not been updated yet).
    /// </summary>
    public static bool IsAllowedHost(string host)
    {
        if (string.IsNullOrWhiteSpace(host) || !HostShape.IsMatch(host))
            return false;
        if (ConfiguredHosts.Length == 0)
            return true;

        host = Normalize(host);
        foreach (var entry in ConfiguredHosts)
        {
            if (entry.StartsWith("*."))
            {
                var suffix = entry.Substring(1); // ".example.com"
                if (host.EndsWith(suffix, StringComparison.Ordinal) && host.Length > suffix.Length)
                    return true;
            }
            else if (host == Normalize(entry))
            {
                return true;
            }
        }
        return false;
    }

    private static string Normalize(string host)
    {
        host = host.ToLowerInvariant();
        return host.StartsWith("www.") ? host.Substring(4) : host;
    }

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
            string hostName = HttpContext.Current.Request.Url.Host;
            if (!IsAllowedHost(hostName))
                return "";

            string key = $"{hostName}-studioName";
            var val = HttpRuntime.Cache[key] as string;
            if (val != null)
                return val;

            string studioName = "";
            try
            {
                studioName = MyHttpClient
                    .WithOrigin($"https://{hostName}")
                    .GetRawSync("/Setting/StudioName", HeaderCallTimeoutSeconds);
            }
            catch (Exception ex)
            {
                System.Diagnostics.Trace.TraceWarning("SpecialStudio.StudioName failed: {0}", ex.GetType().Name);
            }

            // An empty name means the call failed (the API never returns an empty tenant name): retry soon, not in 30 minutes.
            var ok = !string.IsNullOrEmpty(studioName);
            HttpRuntime.Cache.Insert(key, studioName ?? "", null,
                DateTime.Now.AddMinutes(ok ? SuccessCacheMinutes : FailureCacheMinutes),
                Cache.NoSlidingExpiration);
            return studioName ?? "";
        }
    }

    public static EnamadModel Enamad
    {
        get
        {
            string hostName = HttpContext.Current.Request.Url.Host;
            if (!IsAllowedHost(hostName))
                return new EnamadModel();

            string key = $"{hostName}-enamad";
            var val = HttpRuntime.Cache[key] as EnamadModel;
            if (val != null)
                return val;

            EnamadModel model;
            int minutes;
            try
            {
                var enamad = MyHttpClient
                    .WithOrigin($"https://{hostName}")
                    .GetRawSync<EnamadDto>("/Setting/Enamad", HeaderCallTimeoutSeconds);

                model = new EnamadModel(enamad);
                // null = non-200 / non-JSON answer (a tenant without Enamad still returns a DTO with empty fields).
                minutes = enamad == null ? FailureCacheMinutes : SuccessCacheMinutes;
            }
            catch (Exception ex)
            {
                System.Diagnostics.Trace.TraceWarning("SpecialStudio.Enamad failed: {0}", ex.GetType().Name);
                model = new EnamadModel();
                minutes = FailureCacheMinutes; // negative cache: do not hit a down API on every render
            }

            HttpRuntime.Cache.Insert(key, model, null, DateTime.Now.AddMinutes(minutes), Cache.NoSlidingExpiration);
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

            if (name.StartsWith("www."))
                name = name.Replace("www.", "");

            return $"Files/{name}/";
        }
    }
}
