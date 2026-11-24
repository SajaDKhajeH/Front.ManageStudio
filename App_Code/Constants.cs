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
    public static string Version = "2026.11.24.2";
}