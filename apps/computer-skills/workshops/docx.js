// A small uncompressed ZIP writer for the fixed set of WordprocessingML parts.
function makeWorkshopDocx(paragraphs) {
  const ns = 'http://schemas.openxmlformats.org/';
  const word = ns + 'wordprocessingml/2006/main';
  const rel = ns + 'officeDocument/2006/relationships/';
  const escape = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const parts = {
    '[Content_Types].xml': '<Types xmlns="' + ns + 'package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      ['document', 'styles', 'numbering'].map(k => '<Override PartName="/word/' + k + '.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.' +
        (k === 'document' ? 'document.main' : k) + '+xml"/>').join('') + '</Types>',
    '_rels/.rels': '<Relationships xmlns="' + ns + 'package/2006/relationships"><Relationship Id="r1" Type="' + rel + 'officeDocument" Target="word/document.xml"/></Relationships>',
    'word/_rels/document.xml.rels': '<Relationships xmlns="' + ns + 'package/2006/relationships">' +
      ['styles', 'numbering'].map(k => '<Relationship Id="' + k + '" Type="' + rel + k + '" Target="' + k + '.xml"/>').join('') + '</Relationships>',
    'word/styles.xml': '<w:styles xmlns:w="' + word + '"><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:pPr><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style></w:styles>',
    'word/numbering.xml': '<w:numbering xmlns:w="' + word + '"><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:pPr><w:ind w:left="720" w:hanging="360"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>',
    'word/document.xml': '<w:document xmlns:w="' + word + '"><w:body>' + paragraphs.map(p => {
      const props = { heading: '<w:pStyle w:val="Heading1"/>', bullet: '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>', plain: '' };
      return '<w:p><w:pPr>' + props[p.style] + '</w:pPr><w:r><w:t xml:space="preserve">' + escape(p.text) + '</w:t></w:r></w:p>';
    }).join('') + '<w:sectPr/></w:body></w:document>'
  };
  const enc = new TextEncoder();
  const files = [], directory = [];
  let offset = 0, dirSize = 0;
  function header(size, signature) {
    const view = new DataView(new ArrayBuffer(size));
    view.setUint32(0, signature, true);
    return view;
  }
  for (const [path, content] of Object.entries(parts)) {
    const name = enc.encode(path), bytes = enc.encode(content);
    let crc = -1;
    for (const byte of bytes) {
      crc ^= byte;
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    const local = header(30, 0x04034b50), central = header(46, 0x02014b50);
    central.setUint16(4, 20, true);
    for (const [view, shift] of [[local, 0], [central, 2]]) {
      view.setUint16(4 + shift, 20, true);
      view.setUint16(12 + shift, 33, true); // DOS date: 1 January 1980.
      view.setUint32(14 + shift, ~crc, true);
      view.setUint32(18 + shift, bytes.length, true);
      view.setUint32(22 + shift, bytes.length, true);
      view.setUint16(26 + shift, name.length, true);
    }
    central.setUint32(42, offset, true);
    files.push(local.buffer, name, bytes);
    directory.push(central.buffer, name);
    offset += 30 + name.length + bytes.length;
    dirSize += 46 + name.length;
  }
  const end = header(22, 0x06054b50);
  end.setUint16(8, directory.length / 2, true);
  end.setUint16(10, directory.length / 2, true);
  end.setUint32(12, dirSize, true);
  end.setUint32(16, offset, true);
  return new Blob([...files, ...directory, end.buffer], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}
