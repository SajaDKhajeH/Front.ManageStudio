using Newtonsoft.Json;

public class GetTenantInfoForReport
{
    [JsonProperty("title")]
    public string Title { get; set; }
    [JsonProperty("address")]
    public string Address { get; set; }
}