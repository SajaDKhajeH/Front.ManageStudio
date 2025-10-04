using Newtonsoft.Json;
using System.Collections.Generic;

namespace ApiModels
{
    public class GetInvoiceForPrint
    {
        [JsonProperty("sumPrice")]
        public decimal SumPrice { get; set; }
        [JsonProperty("discountPrice")]
        public decimal DiscountPrice { get; set; }
        [JsonProperty("finalPrice")]
        public decimal FinalPrice { get; set; }
        [JsonProperty("familyTitle")]
        public string FamilyTitle { get; set; }
        [JsonProperty("familyTel")]
        public string FamilyTel { get; set; }
        [JsonProperty("date")]
        public string Date { get; set; }
        [JsonProperty("familyAddress")]
        public string FamilyAddress { get; set; }
        [JsonProperty("details")]
        public List<InvoiceDetailForPrint> Details { get; set; }
        public class InvoiceDetailForPrint
        {
            public string Desc { get; set; }
            public int Count { get; set; }
            public decimal Fee { get; set; }
            public decimal Sum { get; set; }
        }
    }
}