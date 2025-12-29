public class EnamadModel
{
    public EnamadModel()
    {
        MetaTag = "";
        HTML = "";
    }
    public EnamadModel(EnamadDto enamad) : this()
    {
        // class=""text-center border rounded p-3 shadow-sm"" style=""max-width: 300px; background-color: #f9f9f9;""
        if (!string.IsNullOrEmpty(enamad?.EnamadId) && !string.IsNullOrEmpty(enamad?.EnamadCode))
        {
            MetaTag = $"<meta name=\"enamad\" content=\"{enamad.EnamadId}\" />";
            HTML = $@"<div id=""enemadBox"">
                                <a  referrerpolicy=""origin"" 
                                    target=""_blank"" 
                                    href=""https://trustseal.enamad.ir/?id={enamad.EnamadId}&Code={enamad.EnamadCode}"">
                                        <img    referrerpolicy=""origin"" 
                                                src=""https://Trustseal.eNamad.ir/logo.aspx?id={enamad.EnamadId}&Code={enamad.EnamadCode}"" 
                                                alt="""" style=""cursor:pointer"" 
                                                id=""{enamad.EnamadCode}"">
                                </a>
                            </div>";
        }
    }
    public string MetaTag { get; set; }
    public string HTML { get; set; }
}