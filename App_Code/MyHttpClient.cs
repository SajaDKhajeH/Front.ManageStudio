using Newtonsoft.Json;
using System.Net.Http;
using System.Threading.Tasks;

public class MyHttpClient
{
    string _token;
    string _origin;

    private MyHttpClient()
    {
    }

    public static MyHttpClient WithOrigin(string origin)
    {
        return new MyHttpClient()
        {
            _origin = origin
        };
    }

    public MyHttpClient WithToken(string jwtToken)
    {
        _token = jwtToken;
        return this;
    }

    public async Task<OperationResult<T>> GetAsync<T>(string route)
    {
        var httpClient = new HttpClient();

        httpClient.BaseAddress = new System.Uri(Constants.BaseApiUrl);

        if (!string.IsNullOrEmpty(_token))
        {
            httpClient.DefaultRequestHeaders.Add("Authorization", $"Bearer {_token}");
        }

        httpClient.DefaultRequestHeaders.Add("Origin", _origin);

        var response = await httpClient.GetAsync(route);
        string content = await response.Content.ReadAsStringAsync();

        httpClient.Dispose();
        httpClient = null;

        if (response.IsSuccessStatusCode)
        {
            var model = JsonConvert.DeserializeObject<OperationResult<T>>(content);
            return model;
        }

        return new OperationResult<T>
        {
            Success = false,
            Message = response.StatusCode.ToString()
        };
    }
    public async Task<T> GetRawAsync<T>(string route)
    {
        var httpClient = new HttpClient();

        httpClient.BaseAddress = new System.Uri(Constants.BaseApiUrl);

        if (!string.IsNullOrEmpty(_token))
        {
            httpClient.DefaultRequestHeaders.Add("Authorization", $"Bearer {_token}");
        }

        httpClient.DefaultRequestHeaders.Add("Origin", _origin);

        var response = await httpClient.GetAsync(route);
        string content = await response.Content.ReadAsStringAsync();

        httpClient.Dispose();
        httpClient = null;

        if (response.IsSuccessStatusCode)
        {
            if (response.Content.Headers.ContentType?.MediaType == "application/json")
            {
                var model = JsonConvert.DeserializeObject<T>(content);
                return model;
            }
            else
            {
                // Handle plain text or other formats
                if (typeof(T) == typeof(string))
                {
                    return (T)(object)content;
                }
                return default(T);
            }

        }

        return default(T);
    }
    public async Task<string> GetRawAsync(string route)
    {
        try
        {
            return await GetRawAsync<string>(route);
        }
        catch
        {
            return "";
        }
    }
}