import PDFDocument from 'pdfkit';

function sanitize(text = '') {
  return String(text)
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x09\x0A\x0D\x20-\xFF]/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\t/g, '  ')
    .trim();
}

function isHeading(line) {
  const value = line.trim();
  if (!value) return false;
  if (value.length > 110) return false;
  if (/^(I{1,3}|IV|V|VI{1,3})\.\s/.test(value)) return true;
  if (/^\d{1,2}\.\s[A-ZÁÉÍÓÚÑ]/.test(value)) return true;
  if (/^(SUMILLA|ASUNTO|HECHOS|FUNDAMENTOS|PETITORIO|ANEXOS|SOLICITO|AGRAVIOS|CLÁUSULAS|CLÁUSULAS|ANTECEDENTES|MEDIOS PROBATORIOS)/i.test(value)) return true;
  return value === value.toUpperCase() && /[A-ZÁÉÍÓÚÑ]{4,}/.test(value) && value.length < 80;
}

export function buildDocumentPdf({ document, legalCase, user }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      bufferPages: true,
      margins: { top: 70, bottom: 80, left: 60, right: 60 },
      info: {
        Title: document.title,
        Author: 'LexPeru AI',
        Subject: legalCase?.reference ? `Caso ${legalCase.reference}` : 'Documento legal',
        Creator: 'LexPeru AI',
      },
    });

    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const pageWidth = doc.page.width;
    const navy = '#1E3A8A';
    const blue = '#2563EB';
    const slate = '#0F172A';
    const muted = '#64748B';

    doc.rect(0, 0, pageWidth, 92).fill(navy);
    doc.rect(0, 92, pageWidth, 4).fill(blue);
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(20).text('LEXPERU AI', 60, 30);
    doc.font('Helvetica').fontSize(9).fillColor('#C7D2FE').text('Orientación legal inteligente para el Perú', 60, 56);
    doc.fontSize(8).fillColor('#E0E7FF').text(`Ref. ${legalCase?.reference || document.id}`, 60, 70);
    const dateLabel = new Date(document.createdAt || Date.now()).toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
    doc.text(dateLabel, 60, 70, { width: pageWidth - 120, align: 'right' });

    doc.fillColor(slate).font('Helvetica-Bold').fontSize(16).text(sanitize(document.title), 60, 125, {
      width: pageWidth - 120,
      align: 'left',
    });

    doc.moveDown(0.4);
    doc.fillColor(muted).font('Helvetica').fontSize(9).text(
      `${user?.fullName || 'Usuario'}${user?.dni ? ` - DNI ${user.dni}` : ''}`,
      60,
      doc.y,
      { width: pageWidth - 120 },
    );

    doc.moveDown(1);
    doc.moveTo(60, doc.y).lineTo(pageWidth - 60, doc.y).strokeColor('#E2E8F0').lineWidth(1).stroke();
    doc.moveDown(1.2);

    const lines = sanitize(document.content).split('\n');
    for (const rawLine of lines) {
      const line = rawLine.trimEnd();
      if (!line.trim()) {
        doc.moveDown(0.55);
        continue;
      }
      if (isHeading(line)) {
        doc.moveDown(0.3);
        doc.font('Helvetica-Bold').fontSize(11.5).fillColor(navy).text(sanitize(line), { lineGap: 2 });
        doc.moveDown(0.2);
      } else if (/^[-•*]\s+/.test(line.trim())) {
        const body = line.trim().replace(/^[-•*]\s+/, '');
        doc.font('Helvetica').fontSize(10.5).fillColor(slate).text(`•  ${sanitize(body)}`, {
          indent: 8,
          lineGap: 2,
          align: 'justify',
        });
      } else {
        doc.font('Helvetica').fontSize(10.5).fillColor(slate).text(sanitize(line), {
          lineGap: 2,
          align: 'justify',
        });
      }
    }

    doc.moveDown(1.5);
    doc.font('Helvetica-Oblique').fontSize(8).fillColor(muted).text(
      'Documento borrador generado con apoyo de inteligencia artificial. No constituye asesoría legal formal ni reemplaza la revisión de un abogado habilitado. Verifique los datos y complete los campos marcados antes de su presentación.',
      { align: 'justify', lineGap: 1 },
    );

    const range = doc.bufferedPageRange();
    for (let index = 0; index < range.count; index += 1) {
      doc.switchToPage(range.start + index);
      const bottom = doc.page.margins.bottom;
      doc.page.margins.bottom = 0;
      doc.font('Helvetica').fontSize(8).fillColor('#94A3B8');
      doc.text(`LexPeru AI - Borrador - ${legalCase?.reference || document.id}`, 60, doc.page.height - 42, {
        width: pageWidth - 120,
        align: 'left',
        lineBreak: false,
      });
      doc.text(`Página ${index + 1} de ${range.count}`, 60, doc.page.height - 42, {
        width: pageWidth - 120,
        align: 'right',
        lineBreak: false,
      });
      doc.page.margins.bottom = bottom;
    }

    doc.end();
  });
}
