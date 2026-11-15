/* Optional integration hook. Do not hardcode guessed legacy endpoints.
 * Claude Code should implement window.StudioReportsAPI.loadReport(request) returning
 * { kpis:[{label,value,unit?,delta?}], trend:{labels,values,label,unit?},
 *   breakdown:[{label,value}], rows:[{columnKey:value}], total:number }
 * and optionally window.StudioReportsAPI.getLookups, exportReport.
 * This empty config intentionally performs NO live network calls.
 */
window.StudioReportsConfig = window.StudioReportsConfig || {pageSize:10, apiVersion:1};
