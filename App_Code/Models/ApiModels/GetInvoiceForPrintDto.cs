using Newtonsoft.Json;

namespace ApiModels
{
    public class GetInvoiceForPrint
    {
        [JsonProperty("modPrice")]
        public decimal ModPrice { get; set; }
        [JsonProperty("paidPrice")]
        public decimal PaidPrice { get; set; }
        [JsonProperty("discountPrice")]
        public decimal DiscountPrice { get; set; }
        [JsonProperty("familyTitle")]
        public string FamilyTitle { get; set; }
        [JsonProperty("date")]
        public string Date { get; set; }
        [JsonProperty("desc")]
        public string Desc { get; set; }
        public string Title { get; set; }
        public ProductModel Product { get; set; }
        public class ProductModel
        {
            public string ProductTitle { get; set; }
            public string Desc { get; set; }
            public decimal Fee { get; set; }
            public int Count { get; set; }
            public decimal Sum { get; set; }
        }
    }
}