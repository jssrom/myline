/*
 * Excel files, written by hand like the zip: an empty table with the right headings, an example, and four lines on how
 * to fill it; and any table that a person takes away, such as the record of what was sent.
 * قوالب Excel للعمارات والموارد البشرية والمدارس. ورقة تملؤها، ومثال، وشرح قصير.
 */
(function (root) {
  'use strict';
  const { num, isArabic } = root.TD && root.TD.num ? root.TD : require('./table.js'), { zip } = root.TD && root.TD.zip ? root.TD : require('./zip.js'), { contactCols } = root.TD && root.TD.contactCols ? root.TD : require('./contact.js');
  const x = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'), at = (i, j) => String.fromCharCode(65 + j) + (i + 1), H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/', M = `xmlns="${NS}spreadsheetml/2006/main"`;
  /** One sheet of up to 26 columns. A phone number is kept as text, so that Excel does not shorten it or drop its first zero. `like` gives the widths when there are no rows yet. */
  function sheetOf({ rows, like = rows, plain }, first) {
    const head = rows[0], c = plain ? { phone: -1, mail: -1 } : contactCols(head), rtl = isArabic(head.join('')) ? ' rightToLeft="1"' : '', text = j => j === c.phone || j === c.mail;
    const cell = (v, i, j) => { const n = i && !text(j) && /^-?\d+(\.\d+)?$/.test(v) ? num(v) : null; return n === null || String(n) !== v ? `<c r="${at(i, j)}" t="inlineStr" s="${i || plain ? 2 : 1}"><is><t xml:space="preserve">${x(v)}</t></is></c>` : `<c r="${at(i, j)}"><v>${n}</v></c>`; };
    return `${H}<worksheet ${M}><sheetViews><sheetView${rtl}${first ? ' tabSelected="1"' : ''} workbookViewId="0">${plain ? '' : '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>'}</sheetView></sheetViews><cols>${head.map((h, j) => `<col min="${j + 1}" max="${j + 1}" width="${Math.min(70, Math.max(13, ...like.map(r => r[j].length + 4)))}" customWidth="1"${text(j) ? ' style="2"' : ''}/>`).join('')}</cols><sheetData>${rows.map((r, i) => `<row r="${i + 1}">${r.map((v, j) => cell(v, i, j)).join('')}</row>`).join('')}</sheetData></worksheet>`;
  }
  /** `sheets` are { name, rows, like, plain }. */
  function workbook(sheets) {
    const n = sheets.map((_, i) => i + 1), files = {
      '[Content_Types].xml': `${H}<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${n.map(k => `<Override PartName="/xl/worksheets/sheet${k}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`,
      '_rels/.rels': `${H}<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
      'xl/workbook.xml': `${H}<workbook ${M} xmlns:r="${NS}officeDocument/2006/relationships"><sheets>${sheets.map((s, i) => `<sheet name="${x(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`,
      'xl/_rels/workbook.xml.rels': `${H}<Relationships xmlns="${NS}package/2006/relationships">${n.map(k => `<Relationship Id="rId${k}" Type="${NS}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${k}.xml"/>`).join('')}<Relationship Id="rId${n.length + 1}" Type="${NS}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
      'xl/styles.xml': `${H}<styleSheet ${M}><fonts count="2"><font><sz val="12"/><name val="Calibri"/></font><font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF5A35C8"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>`
    };
    sheets.forEach((s, i) => { files[`xl/worksheets/sheet${i + 1}.xml`] = sheetOf(s, !i); });
    return new Blob([zip(Object.entries(files).map(([name, t]) => ({ name, data: new TextEncoder().encode(t) })))], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  const EMPTY = 'جدولي', SAMPLE = 'مثال';
  const HOW = [['1. املأ ورقة «جدولي»: سطر لكل شخص. ولا تغيّر العناوين.'], ['2. اكتب الهاتف برمز الدولة، أو 8 أرقام للهواتف في عُمان.'], ['3. احفظ الملف، ثم افتحه في Myline من زر «ملف».'], ['4. تستطيع أن تضيف أعمدة، فتظهر لصاحبها.']];
  const template = rows => workbook([{ name: EMPTY, rows: [rows[0]], like: rows }, { name: SAMPLE, rows }, { name: 'اقرأني', rows: HOW, plain: true }]);

  const T = s => s.split('\n').map(r => r.split('|')), P = n => `+1 202 555 01${n}`;   // numbers that belong to nobody
  /** What each kind of management sends most. */
  const TEMPLATES = {
    'العمارات': {
      'رسوم الصيانة': T(`الشقة|الساكن|الهاتف|المطلوب|المدفوع|المتبقي\nشقة 1|سالم|${P(41)}|25|25|0\nشقة 2|هدى|${P(42)}|25|10|15\nشقة 3|خالد|${P(43)}|25|0|25`),
      'الإيجارات': T(`المستأجر|الوحدة|الهاتف|الإيجار|المدفوع|المتبقي|نهاية العقد\nسالم|محل 1|${P(44)}|300|300|0|2027-06-30\nمريم|شقة 7|${P(45)}|220|0|220|2027-02-28`)
    },
    'الموارد البشرية': {
      'المناوبات': T(`الموظف|القسم|اللغة|الهاتف|الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس\nسالم|المخزن|عربي|${P(46)}|صباح|صباح|مساء|مساء|راحة\nRahim|المخزن|بنغالي|${P(47)}|مساء|مساء|راحة|صباح|صباح`),
      'رصيد الإجازات': T(`الموظف|القسم|الهاتف|الإيميل|الرصيد السنوي|الإجازات المستعملة|الإجازات المتبقية\nسالم|الهندسة|${P(48)}|salim@example.com|30|18|12\nهدى|المبيعات|${P(49)}|huda@example.com|30|21|9`),
      'قسائم الرواتب': T(`الموظف|القسم|الهاتف|الراتب|الإضافي|الخصم|الصافي\nسالم|الهندسة|${P(58)}|500|30|10|520\nهدى|المبيعات|${P(59)}|620|15|0|635`),
      'كشف الشهر': T(`الموظف|القسم|الهاتف|الإيميل|أيام الحضور|أيام الغياب|الساعات الإضافية|ملاحظة\nسالم|الهندسة|${P(50)}|salim@example.com|22|0|6|\nهدى|المبيعات|${P(51)}|huda@example.com|20|2|0|يُرجى إحضار شهادة الإجازة`)
    },
    'المدارس الخاصة': {
      'الدرجات': T(`الطالب|الصف|هاتف ولي الأمر|الواجب من 20|المشاركة من 10|الاختبار من 70|المجموع من 100\nسالم|السابع|${P(52)}|17|8|60|85\nمريم|السابع|${P(53)}|19|9|65|93`),
      'الأقساط': T(`الطالب|الصف|هاتف ولي الأمر|القسط|المدفوع|المتبقي\nسالم|السابع|${P(54)}|180|180|0\nمريم|السابع|${P(55)}|180|90|90`),
      'الغياب': T(`الطالب|الصف|هاتف ولي الأمر\nسالم|السابع|${P(56)}\nمريم|السابع|${P(57)}`)
    }
  };
  const api = { template, workbook, TEMPLATES, EMPTY_SHEET: EMPTY, SAMPLE_SHEET: SAMPLE };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
