using ApiModels;
using System;
using System.Collections.Generic;
using System.Diagnostics.Metrics;
using System.Linq;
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
        public static dynamic PrintInvoice(Guid invoiceId)
        {
            try
            {
                string relativePath = null;
                //Files/localhost/Factors/302dc1c2-c0c7-4274-a41e-c30002a4d8d8.jpg
                // return new
                // {
                //     Result = relativePath != null,
                //     Message = relativePath == null ? "خطا درچاپ" : "ذخیره فاکتور با موفقیت انجام شد",
                //     Url = relativePath
                // };

                string route = $"/Invoice/GetForPrint?guid={invoiceId}";
                //string jwtToken = HttpContext.Current.Request.Headers["X-CSRF-Token"];
                string origin = $"https://{HttpContext.Current.Request.Url.Host}";
                if (origin.Contains("localhost") && !origin.Contains("localhost:"))
                {
                    origin = $"{origin}:{HttpContext.Current.Request.Url.Port}";
                }

                var res =
                    Task.Run(async () => await MyHttpClient
                        .WithOrigin(origin)
                        .GetAsync<GetInvoiceForPrint>(route)
                    ).Result;

                route = "/Tenant/GetTenantInfoForReport";
                var studioRes =
                    Task.Run(async () => await MyHttpClient
                        .WithOrigin(origin)
                        .GetAsync<GetTenantInfoForReport>(route)
                    ).Result;


                if (!res.Success)
                {
                    return new
                    {
                        Result = false,
                        Message = res.Message
                    };
                }

                if (!studioRes.Success)
                {
                    return new
                    {
                        Result = false,
                        Message = studioRes.Message
                    };
                }

                var studio = studioRes.Data;
                string priceUnit = studio.IsToman ? "تومان" : "ریال";

                var factorDetail = res.Data;
                var factorDetails = res.Data.Details.Select(x => new
                {
                    Count = x.Count,
                    Fee = x.Fee.ToPrice(priceUnit),
                    Sum = x.Sum.ToPrice(priceUnit),
                    Desc = x.Desc
                }).ToList();


                string logoUrl = SpecialStudio.Logo;
                var variables = new Dictionary<string, string>
                {
                    { "SumFactor", factorDetail.SumPrice.ToPrice(priceUnit) },
                    { "DiscountPrice", factorDetail.DiscountPrice.ToPrice(priceUnit) },
                    { "FinanStatus", factorDetail.FinalPrice.ToPrice(priceUnit) },
                    { "DepositPrice", factorDetail.FinalPrice.ToPrice(priceUnit) },
                    { "CustomerAddress", factorDetail.FamilyAddress },
                    { "AggrementDate", factorDetail.Date },


                    { "Name_Men", factorDetail.FatherFirstName },
                    { "Family_Men", factorDetail.FatherLastName },
                    { "FamilyTitle", factorDetail.FamilyTitle },
                    { "Mobile_Men", factorDetail.FatherMobile },
                    { "Name_Women", factorDetail.MotherFirstName },
                    { "Family_Women", factorDetail.MotherLastName },
                    { "Mobile_Women", factorDetail.MotherMobile },
                    { "CeremonyDate", factorDetail.ProjectStartDate },
                    { "ProjectType", factorDetail.ProjectTypeTitle },

                    { "LogoUrl", logoUrl },
                    { "StudioName", studio.Title },
                    { "StudioPhone", studio.Tel },
                    { "StudioAddress", studio.Address }
                };
                //string url = $"files/temp/{Guid.NewGuid().ToString("N")}.jpg";
                string url = $"Files/Factors/{invoiceId}.jpg";
                relativePath = AdakStiReportBuilder.WithName("invoice.mrt")
                    .WithData(factorDetails)
                    .WithVaiables(variables)
                    .SaveFile(url, Stimulsoft.Report.StiExportFormat.ImageJpeg);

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