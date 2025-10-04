using Newtonsoft.Json;

public class GetTenantInfoForReport
{
    [JsonProperty("title")]
    public string Title { get; set; }
    [JsonProperty("address")]
    public string Address { get; set; }
    [JsonProperty("isToman")]
    public bool IsToman { get; set; }
    public string Tel { get; set; }
}