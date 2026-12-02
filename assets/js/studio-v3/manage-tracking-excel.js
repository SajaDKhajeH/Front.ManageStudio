/* Dependency-free, native XLSX writer. All tracking values are stored as TEXT to
   preserve leading zeros in identifiers and avoid spreadsheet formula injection. */
(function (root) {
  'use strict';
  function xml(s) {
    return String(s == null ? '' : s).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    table[i] = c >>> 0;
  }
  function crc(buf) {
    let v = -1;
    for (let i = 0; i < buf.length; i++) v = (v >>> 8) ^ table[(v ^ buf[i]) & 255];
    return (v ^ -1) >>> 0;
  }
  function le16(n) { return [n & 255, (n >>> 8) & 255]; }
  function le32(n) { return [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]; }
  function merge(parts) {
    const size = parts.reduce((t, p) => t + p.length, 0);
    const out = new Uint8Array(size); let at = 0;
    for (const part of parts) { out.set(part, at); at += part.length; }
    return out;
  }
  function zip(files) {
    const enc = new TextEncoder(); let pos = 0;
    const local = [], central = [];
    for (const file of files) {
      const name = enc.encode(file[0]), bytes = enc.encode(file[1]);
      const check = crc(bytes), localPos = pos;
      const head = Uint8Array.from([80,75,3,4,20,0,0,8,0,0,0,0,0,0,...le32(check),...le32(bytes.length),...le32(bytes.length),...le16(name.length),0,0]);
      local.push(head,name,bytes); pos += head.length + name.length + bytes.length;
      central.push(Uint8Array.from([80,75,1,2,20,0,20,0,0,8,0,0,0,0,0,0,...le32(check),...le32(bytes.length),...le32(bytes.length),...le16(name.length),0,0,0,0,0,0,0,0,0,0,0,0,...le32(localPos)]),name);
    }
    const cd = merge(central);
    return merge([...local, cd, Uint8Array.from([80,75,5,6,0,0,0,0,...le16(files.length),...le16(files.length),...le32(cd.length),...le32(pos),0,0])]);
  }
  function col(n) { let s = ''; for (++n; n; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; }
  function save(rows, name) {
    if (!Array.isArray(rows) || !rows.length) throw new Error('اطلاعاتی برای خروجی وجود ندارد');
    const cells = rows.map((row, i) => '<row r="' + (i+1) + '">' + row.map((v, j) =>
      '<c r="'+col(j)+(i+1)+'" t="inlineStr"'+(i===0?' s="1"':'')+'><is><t xml:space="preserve">'+xml(v)+'</t></is></c>').join('') + '</row>').join('');
    const sheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0" rightToLeft="1"/></sheetViews><sheetFormatPr defaultRowHeight="18"/><sheetData>'+cells+'</sheetData></worksheet>';
    const types = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>';
    const rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';
    const workbook = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets><sheet name="پیگیری‌ها" sheetId="1" r:id="rId1"/></sheets></workbook>';
    const bookrels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
    const styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/></font><font><b/><sz val="11"/></font></fonts><fills count="1"><fill><patternFill patternType="none"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf fontId="0" fillId="0" borderId="0" xfId="0"/><xf fontId="1" fillId="0" borderId="0" xfId="0"/></cellXfs></styleSheet>';
    const bytes = zip([['[Content_Types].xml',types],['_rels/.rels',rels],['xl/workbook.xml',workbook],['xl/_rels/workbook.xml.rels',bookrels],['xl/worksheets/sheet1.xml',sheet],['xl/styles.xml',styles]]);
    const url = URL.createObjectURL(new Blob([bytes], {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
    const a = document.createElement('a'); a.href=url; a.download=name || 'ManageTracking.xlsx'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
    return bytes;
  }
  root.StudioTrackingExcelV3 = { save: save };
})(window);
