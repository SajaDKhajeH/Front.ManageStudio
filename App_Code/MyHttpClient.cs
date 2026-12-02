using Newtonsoft.Json;
 using System.Net.Http;
 using System.Threading.Tasks;
 
 public class MyHttpClient
 {
     private static readonly HttpClient _sharedClient = new HttpClient
     {
         BaseAddress = new System.Uri(System.Configuration.ConfigurationManager.AppSettings["ApiBaseUrl"]),
         Timeout = System.TimeSpan.FromSeconds(15)
     };
 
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
         var request = new HttpRequestMessage(HttpMethod.Get, route);
         if (!string.IsNullOrEmpty(_token))
             request.Headers.Add("Authorization", $"Bearer {_token}");
         if (!string.IsNullOrEmpty(_origin))
             request.Headers.Add("Origin", _origin);
 
         var response = await _sharedClient.SendAsync(request).ConfigureAwait(false);
         string content = await response.Content.ReadAsStringAsync().ConfigureAwait(false);
 
         if (response.IsSuccessStatusCode)
         {
             var model = JsonConvert.DeserializeObject<OperationResult<T>>(content);
             return model;
         }

         // Business failures may come back as 4xx with the same Result envelope; keep the server message.
         var failure = TryDeserialize<OperationResult<T>>(content);
         if (failure != null && !string.IsNullOrEmpty(failure.Message))
         {
             failure.Success = false;
             return failure;
         }

         return new OperationResult<T>
         {
             Success = false,
             Message = response.StatusCode.ToString()
         };
     }
     private static TModel TryDeserialize<TModel>(string json) where TModel : class
     {
         if (string.IsNullOrWhiteSpace(json))
             return null;
         try
         {
             return JsonConvert.DeserializeObject<TModel>(json);
         }
         catch (JsonException)
         {
             return null;
         }
     }

     public async Task<T> GetRawAsync<T>(string route)
     {
         var request = new HttpRequestMessage(HttpMethod.Get, route);
         if (!string.IsNullOrEmpty(_token))
             request.Headers.Add("Authorization", $"Bearer {_token}");
         if (!string.IsNullOrEmpty(_origin))
             request.Headers.Add("Origin", _origin);
 
         var response = await _sharedClient.SendAsync(request).ConfigureAwait(false);
         string content = await response.Content.ReadAsStringAsync().ConfigureAwait(false);
 
         if (response.IsSuccessStatusCode)
         {
             if (response.Content.Headers.ContentType?.MediaType == "application/json")
             {
                 var model = JsonConvert.DeserializeObject<T>(content);
                 return model;
             }
             else
             {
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
             return await GetRawAsync<string>(route).ConfigureAwait(false);
         }
         catch
         {
             return "";
         }
     }
 
     /// <summary>
     /// Blocking GET used while a page renders (master-page header). timeoutSeconds greater than 0 caps this call
     /// below the shared client's 15 s so a slow API cannot hold request threads (FE-MED-04).
     /// </summary>
     public T GetRawSync<T>(string route, int timeoutSeconds = 0)
     {
         var request = new HttpRequestMessage(HttpMethod.Get, route);
         if (!string.IsNullOrEmpty(_token))
             request.Headers.Add("Authorization", $"Bearer {_token}");
         if (!string.IsNullOrEmpty(_origin))
             request.Headers.Add("Origin", _origin);
 
         HttpResponseMessage response;
         if (timeoutSeconds > 0)
         {
             using (var cts = new System.Threading.CancellationTokenSource(System.TimeSpan.FromSeconds(timeoutSeconds)))
             {
                 response = _sharedClient.SendAsync(request, cts.Token).ConfigureAwait(false).GetAwaiter().GetResult();
             }
         }
         else
         {
             response = _sharedClient.SendAsync(request).ConfigureAwait(false).GetAwaiter().GetResult();
         }
         string content = response.Content.ReadAsStringAsync().ConfigureAwait(false).GetAwaiter().GetResult();

         if (response.IsSuccessStatusCode)
         {
             if (response.Content.Headers.ContentType?.MediaType == "application/json")
             {
                 return JsonConvert.DeserializeObject<T>(content);
             }
             if (typeof(T) == typeof(string))
             {
                 return (T)(object)content;
             }
             return default(T);
         }
 
         return default(T);
     }
 
     public string GetRawSync(string route, int timeoutSeconds = 0)
     {
         try
         {
             return GetRawSync<string>(route, timeoutSeconds);
         }
         catch (System.Exception ex)
         {
             // Log only the route and exception type - never the response body.
             System.Diagnostics.Trace.TraceWarning("MyHttpClient GET {0} failed: {1}", route, ex.GetType().Name);
             return "";
         }
     }
 }
