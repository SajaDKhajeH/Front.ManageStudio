using System.Configuration;

public class Constants
{
    public static string BaseApiUrl
    {
        get
        {
            return ConfigurationSettings.AppSettings["ApiBaseUrl"];
        }
    }
    public static string Version = "2026.12.14.10";

    /// <summary>
    /// Alert Center deployment switch (web.config appSettings "AlertCenterMode"): "live", "demo" or "disabled".
    /// Unset or unknown = empty, so assets/js/alerts/alert-config.js keeps its safe default (demo on loopback, otherwise disabled).
    /// </summary>
    public static string AlertCenterMode
    {
        get
        {
            var mode = ConfigurationSettings.AppSettings["AlertCenterMode"];
            return mode == "live" || mode == "demo" || mode == "disabled" ? mode : string.Empty;
        }
    }
}