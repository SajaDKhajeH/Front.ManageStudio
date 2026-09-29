using Stimulsoft.Report;
using Stimulsoft.Report.Export;
using System.Collections.Generic;
using System.IO;
using System.Web;

public class AdakStiReportBuilder
{
    StiReport Report;
    public static AdakStiReportBuilder WithName(string name)
    {
        AdakStiReportBuilder builder = new AdakStiReportBuilder();
        builder.Report = new StiReport();
        var publicReport = "Files/Reports/" + name;
        var specialReport = GetSpecialPath(publicReport);
        if (File.Exists(HttpContext.Current.Server.MapPath(specialReport)))
        {
            builder.Report.Load(HttpContext.Current.Server.MapPath(specialReport));
        }
        else
        {
            builder.Report.Load(HttpContext.Current.Server.MapPath(publicReport));
        }

        #region Crack
        if (!File.Exists(HttpContext.Current.Server.MapPath("Stimulsoft/account.dat")))
            File.Copy(HttpContext.Current.Server.MapPath("Files/Reports/StiCrack/account.dat"),
                HttpContext.Current.Server.MapPath("Stimulsoft/account.dat"), true);
        if (!File.Exists(HttpContext.Current.Server.MapPath("Stimulsoft/license.key")))
            File.Copy(HttpContext.Current.Server.MapPath("Files/Reports/StiCrack/license.key"),
                HttpContext.Current.Server.MapPath("Stimulsoft/license.key"), true);
        #endregion

        return builder;
    }
    public AdakStiReportBuilder WithData(object data)
    {
        Report.RegData("Data", data);
        return this;
    }
    public AdakStiReportBuilder WithVaiables(Dictionary<string, string> variables)
    {
        foreach (var variable in variables)
        {
            try
            {
                if (Report.Dictionary.Variables[variable.Key] != null)
                {
                    Report.Dictionary.Variables[variable.Key].Value = variable.Value;
                }
            }
            catch
            {

            }

        }
        return this;
    }
    public string SaveFile(string path, StiExportFormat format)
    {
        path = GetSpecialPath(path);
        Report.RegReportDataSources();
        Report.Compile();
        Report.Render();
        using (var ms = new MemoryStream())
        {
            if (format == StiExportFormat.Pdf)
            {
                var exportSettings = new StiPdfExportSettings
                {
                    EmbeddedFonts = true
                };
                Report.ExportDocument(format, ms, exportSettings);
            }
            else
            {
                var settings = new StiImageExportSettings
                {
                    ImageFormat = StiImageFormat.Color,
                    ImageResolution = 300,
                    ImageType = StiImageType.Jpeg,
                    MultipleFiles = false
                };

                Report.ExportDocument(format, ms, settings);
            }
            if (File.Exists(HttpContext.Current.Server.MapPath(path)))
            {
                File.Delete(HttpContext.Current.Server.MapPath(path));
            }
            string fullPath = HttpContext.Current.Server.MapPath(path);
            string directory = Path.GetDirectoryName(fullPath);
            if (!Directory.Exists(directory))
            {
                Directory.CreateDirectory(directory);
            }
            File.WriteAllBytes(HttpContext.Current.Server.MapPath(path), ms.ToArray());
        }
        Report.Dispose();
        return path;
    }
    public string SavePDF(string path)
    {
        path = GetSpecialPath(path);
        Report.RegReportDataSources();
        Report.Compile();
        Report.Render();
        using (var ms = new MemoryStream())
        {
            var pdfExportSettings = new StiPdfExportSettings
            {
                EmbeddedFonts = true, // تعبیه فونت
            };
            Report.ExportDocument(StiExportFormat.Pdf, ms, pdfExportSettings);
            File.WriteAllBytes(HttpContext.Current.Server.MapPath(path), ms.ToArray());
        }
        Report.Dispose();
        return path;
    }
    public bool SavePNG(string path)
    {
        path = GetSpecialPath(path);
        Report.RegReportDataSources();
        Report.Compile();
        Report.Render();
        using (MemoryStream ms = new MemoryStream())
        {
            Report.ExportDocument(StiExportFormat.ImagePng, ms);
            File.WriteAllBytes(HttpContext.Current.Server.MapPath(path), ms.ToArray());
        }
        Report.Dispose();
        return true;
    }
    public bool SaveExcel(string path)
    {
        path = GetSpecialPath(path);
        Report.RegReportDataSources();
        Report.Compile();
        Report.Render();
        using (MemoryStream ms = new MemoryStream())
        {
            Report.ExportDocument(StiExportFormat.Excel2007, ms);
            File.WriteAllBytes(HttpContext.Current.Server.MapPath(path), ms.ToArray());
        }
        Report.Dispose();
        return true;
    }
    private static string GetSpecialPath(string path)
    {
        string name = HttpContext.Current?.Request.Url.Host;
        if (string.IsNullOrEmpty(name))
        {
            name = "unknown";
        }
        path = path.Replace("Files/", $"Files/{name}/");
        return path;
    }
}