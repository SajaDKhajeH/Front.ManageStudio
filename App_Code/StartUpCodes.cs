using Stimulsoft.Base;
using System;
using System.IO;

/// <summary>
/// Summary description for StartUpCodes
/// </summary>
public class StartUpCodes
{
    public static void RegisterCustomFonts()
    {
        var basePath = Path.Combine(AppContext.BaseDirectory, "Files", "Fonts");

        var fonts = Directory.GetFiles(basePath);
        foreach (var font in fonts)
        {
            StiFontCollection.AddFontFile(font);
        }
    }
}