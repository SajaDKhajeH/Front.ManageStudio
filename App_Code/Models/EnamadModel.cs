public class EnamadModel
{
    public EnamadModel()
    {
        Title = "سامانه مدیریت آتلیه";
        MetaTag = "";
        HTML = "";
    }
    public EnamadModel(EnamadDto enamad) : this()
    {
        if (!string.IsNullOrEmpty(enamad?.EnamadId) && !string.IsNullOrEmpty(enamad?.EnamadCode))
        {
            MetaTag = $"<meta name=\"enamad\" content=\"{enamad.EnamadId}\" />";
            Title = enamad.EnamadId;
            HTML = $@"                
                            <div id=""enemadBox"" class=""text-center border rounded p-3 shadow-sm"" style=""max-width: 300px; background-color: #f9f9f9;"">
                                <a referrerpolicy=""origin"" target=""_blank"" rel=""noopener noreferrer"" href=""https://trustseal.enamad.ir/?id={enamad.EnamadId}&code={enamad.EnamadCode}"">
                                    <img referrerpolicy=""origin"" src=""https://trustseal.enamad.ir/logo.aspx?id={enamad.EnamadId}&code={enamad.EnamadCode}""
                                        alt=""Enamad""
                                        style=""cursor: pointer""
                                        id=""enamadLogo"">
                                </a>
                            </div>";
        }
    }
    public string MetaTag { get; set; }
    public string HTML { get; set; }
    public string Title { get; set; }
}