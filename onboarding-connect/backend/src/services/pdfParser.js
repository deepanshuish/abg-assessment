const PDFParser = require('pdf2json');

function extractTextFromPDF(filePath) {
  return new Promise((resolve, reject) => {
    const parser = new PDFParser(null, 1); // 1 = raw text mode

    parser.on('pdfParser_dataReady', (pdfData) => {
      const text = parser.getRawTextContent();
      resolve(text);
    });

    parser.on('pdfParser_dataError', (err) => {
      reject(new Error(err.parserError || 'PDF parsing failed'));
    });

    parser.loadPDF(filePath);
  });
}

module.exports = { extractTextFromPDF };
