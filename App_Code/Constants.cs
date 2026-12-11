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
    public static string Version = "2026.12.11.25";
}