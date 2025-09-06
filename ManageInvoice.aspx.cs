using ApiModels;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using System.Web;
using System.Web.Services;

namespace AdakStudio
{
    public partial class ManageInvoice : System.Web.UI.Page
    {
        protected void Page_Load(object sender, EventArgs e)
        {
        }
        [WebMethod]
        public static dynamic PrintInvoice(string id)
        {
            try
            {
                string route = $"/Invoice/GetForPrint?id={id}";
                string jwtToken = HttpContext.Current.Request.Headers["X-CSRF-Token"];
                string origin = $"https://{HttpContext.Current.Request.Url.Host}";

                var res =
                    Task.Run(async () => await MyHttpClient
                        .WithOrigin(origin)
                        .WithToken(jwtToken)
                        .GetAsync<GetInvoiceForPrint>(route)
                    ).Result;

                if (!res.Success)
                {
                    return new
                    {
                        Result = false,
                        Message = res.Message
                    };
                }
                var factorDetail = res.Data;
                var variables = new Dictionary<string, string>
                {
                    { "ModPrice", factorDetail.ModPrice.ToString() },
                    { "PaidPrice", factorDetail.PaidPrice.ToString() },
                    { "DiscountPrice", factorDetail.DiscountPrice.ToString() },
                    { "FamilyTitle", factorDetail.FamilyTitle },
                    { "FactorDate", factorDetail.Date },
                    { "FactorDesc", factorDetail.Desc },
                    { "FactorTitle", factorDetail.Title },
                };
                //string url = $"files/temp/{Guid.NewGuid().ToString("N")}.jpg";
                string url = $"Files/Factors/{id}.jpg";
                var relativePath = AdakStiReportBuilder.WithName("invoice.mrt")
                     .WithData(factorDetail.Product)
                     .WithVaiables(variables)
                     .SaveImage(url);

                return new
                {
                    Result = relativePath != null,
                    Message = relativePath == null ? "خطا درچاپ" : "ذخیره فاکتور با موفقیت انجام شد",
                    Url = relativePath
                };

            }
            catch (Exception ex)
            {
                return new
                {
                    Result = false,
                    Message = "خطایی در ذخیره فاکتور رخ داده است",
                    Url = ex.Message
                };
            }
        }
    }
}