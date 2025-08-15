/// <summary>
/// Summary description for PublicMethod
/// </summary>
public class PublicMethod
{
    public static string Pagination()
    {
        string html = "";
        html = @"<option value='5' selected>5 تا</option>
                 <option value='10'>10 تا</option>
                <option value='20'>20 تا</option>
                <option value='50'>50 تا</option>
                <option value='100'>100 تا</option>
                <option value='500'>500 تا</option>
                <option value='1000000'>همه موارد</option>";
        return html;
    }
}