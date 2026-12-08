import { Injectable } from '@nestjs/common';
import * as PDFDocument from 'pdfkit';
import { ChurchSettings } from '../church-settings/entities/church-settings.entity';
import { ChristianCertificate } from './entities/christian-certificate.entity';
import { ChristianRecommendation } from './entities/christian-recommendation.entity';
import { MarriageCertificate } from './entities/marriage-certificate.entity';

@Injectable()
export class CertificatePdfService {
  private buildPdf(
    render: (doc: PDFKit.PDFDocument) => void,
  ): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        size: 'A4',
        layout: 'portrait',
        margin: 40,
      });

      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      render(doc);
      doc.end();
    });
  }

  private drawDocumentChrome(
    doc: PDFKit.PDFDocument,
    settings: ChurchSettings,
    title: string,
  ): number {
    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;

    doc
      .lineWidth(3)
      .strokeColor('#1e3a5f')
      .rect(28, 28, pageWidth - 56, pageHeight - 56)
      .stroke();

    doc
      .lineWidth(1)
      .strokeColor('#c59b27')
      .rect(36, 36, pageWidth - 72, pageHeight - 72)
      .stroke();

    let y = 58;
    if (settings.churchLogoUrl?.startsWith('data:image/')) {
      try {
        const base64Data = settings.churchLogoUrl.split(',')[1];
        const imgBuffer = Buffer.from(base64Data, 'base64');
        doc.image(imgBuffer, pageWidth / 2 - 32, y, {
          width: 64,
          height: 64,
          align: 'center',
        });
        y += 72;
      } catch {
        y += 10;
      }
    } else {
      doc
        .circle(pageWidth / 2, y + 22, 22)
        .lineWidth(1.5)
        .strokeColor('#c59b27')
        .stroke();
      doc
        .moveTo(pageWidth / 2, y + 8)
        .lineTo(pageWidth / 2, y + 36)
        .moveTo(pageWidth / 2 - 10, y + 18)
        .lineTo(pageWidth / 2 + 10, y + 18)
        .lineWidth(2.5)
        .strokeColor('#1e3a5f')
        .stroke();
      y += 56;
    }

    doc
      .font('Helvetica-Bold')
      .fontSize(18)
      .fillColor('#1e3a5f')
      .text(settings.churchName.toUpperCase(), 55, y, {
        align: 'center',
        width: pageWidth - 110,
      });

    y = doc.y + 5;
    doc
      .font('Helvetica')
      .fontSize(9.5)
      .fillColor('#4a5568')
      .text(settings.churchAddress, 55, y, {
        align: 'center',
        width: pageWidth - 110,
      });
    y = doc.y + 2;
    doc.text(settings.churchContactInfo, 55, y, {
      align: 'center',
      width: pageWidth - 110,
    });

    y = doc.y + 16;
    doc
      .moveTo(80, y)
      .lineTo(pageWidth - 80, y)
      .lineWidth(1.5)
      .strokeColor('#c59b27')
      .stroke();

    y += 20;
    doc
      .font('Helvetica-Bold')
      .fontSize(17)
      .fillColor('#1e3a5f')
      .text(title, 55, y, {
        align: 'center',
        width: pageWidth - 110,
        characterSpacing: 1.1,
      });

    return doc.y;
  }

  private drawSignatureAndStamp(
    doc: PDFKit.PDFDocument,
    settings: ChurchSettings,
    signerName?: string,
    signerTitle?: string,
  ) {
    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const sigY = pageHeight - 205;

    doc
      .moveTo(75, sigY + 42)
      .lineTo(245, sigY + 42)
      .lineWidth(1)
      .strokeColor('#334155')
      .stroke();

    doc
      .font('Helvetica-Bold')
      .fontSize(10.5)
      .fillColor('#0f172a')
      .text(signerName || settings.authorizedLeaderName, 75, sigY + 50, {
        width: 170,
        align: 'center',
      });
    doc
      .font('Helvetica')
      .fontSize(9.5)
      .fillColor('#475569')
      .text(signerTitle || settings.authorizedLeaderPosition, 75, sigY + 65, {
        width: 170,
        align: 'center',
      });

    const stampCenterX = pageWidth - 155;
    const stampCenterY = sigY + 34;
    doc
      .circle(stampCenterX, stampCenterY, 42)
      .lineWidth(1.2)
      .dash(4, { space: 3 })
      .strokeColor('#64748b')
      .stroke()
      .undash();

    doc
      .font('Helvetica-Bold')
      .fontSize(8)
      .fillColor('#64748b')
      .text('OFFICIAL', stampCenterX - 35, stampCenterY - 12, {
        width: 70,
        align: 'center',
      })
      .text('CHURCH STAMP', stampCenterX - 35, stampCenterY, {
        width: 70,
        align: 'center',
      });

    if (settings.certificateFooterText) {
      doc
        .font('Helvetica-Oblique')
        .fontSize(8.5)
        .fillColor('#64748b')
        .text(settings.certificateFooterText, 65, pageHeight - 86, {
          align: 'center',
          width: pageWidth - 130,
        });
    }
  }

  private formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  private drawMemberPortrait(
    doc: PDFKit.PDFDocument,
    photoUrl: string | null | undefined,
    x: number,
    y: number,
    width = 76,
    height = 88,
  ): boolean {
    if (!photoUrl?.startsWith('data:image/')) {
      return false;
    }
    try {
      const base64Data = photoUrl.split(',')[1];
      if (!base64Data) return false;
      const imgBuffer = Buffer.from(base64Data, 'base64');
      doc
        .roundedRect(x - 3, y - 3, width + 6, height + 6, 4)
        .fillAndStroke('#ffffff', '#c59b27');
      doc.image(imgBuffer, x, y, {
        fit: [width, height],
        align: 'center',
        valign: 'center',
      });
      return true;
    } catch {
      return false;
    }
  }

  async generatePdfBuffer(
    certificate: ChristianCertificate,
    settings: ChurchSettings,
  ): Promise<Buffer> {
    return this.buildPdf((doc) => {
      const pageWidth = doc.page.width;
      const christian = certificate.christian;
      let y = this.drawDocumentChrome(
        doc,
        settings,
        'CHRISTIAN REGISTRATION CERTIFICATE',
      );

      y += 22;
      doc
        .font('Helvetica-Oblique')
        .fontSize(11.5)
        .fillColor('#4a5568')
        .text('This is to officially certify that', 55, y, {
          align: 'center',
          width: pageWidth - 110,
        });

      y = doc.y + 14;
      doc
        .font('Helvetica-Bold')
        .fontSize(24)
        .fillColor('#0f172a')
        .text(`${christian.firstName} ${christian.lastName}`, 55, y, {
          align: 'center',
          width: pageWidth - 110,
        });

      y = doc.y + 6;
      doc
        .moveTo(140, y)
        .lineTo(pageWidth - 140, y)
        .lineWidth(0.8)
        .strokeColor('#94a3b8')
        .stroke();

      y += 18;
      doc
        .font('Helvetica')
        .fontSize(11)
        .fillColor('#334155')
        .text(
          'is a duly registered member in good standing and fellowship of this church.',
          70,
          y,
          { align: 'center', width: pageWidth - 140 },
        );

      y = doc.y + 24;
      const boxLeft = 68;
      const boxWidth = pageWidth - 136;
      doc
        .roundedRect(boxLeft, y, boxWidth, 195, 6)
        .fillAndStroke('#f8fafc', '#cbd5e1');

      const hasPortrait = this.drawMemberPortrait(
        doc,
        christian.profilePictureUrl,
        boxLeft + boxWidth - 96,
        y + 20,
        76,
        92,
      );

      const rows: [string, string][] = [
        ['Christian Registration No.', christian.registrationNumber],
        ['Certificate Serial No.', certificate.certificateNumber || '—'],
        ['Gender', christian.gender === 'MALE' ? 'Male' : 'Female'],
        ['Assigned Homecell', christian.homecell?.name || 'Unassigned'],
        ['Registration Date', this.formatDate(christian.createdAt)],
        [
          'Certificate Issue Date',
          certificate.issueDate ? this.formatDate(certificate.issueDate) : '—',
        ],
      ];

      let rowY = y + 20;
      const valueWidth = hasPortrait ? boxWidth - 335 : boxWidth - 244;
      for (const [label, value] of rows) {
        doc
          .font('Helvetica-Bold')
          .fontSize(10.5)
          .fillColor('#475569')
          .text(label, boxLeft + 24, rowY, { width: 175 });
        doc
          .font('Helvetica')
          .fontSize(10.5)
          .fillColor('#0f172a')
          .text(value, boxLeft + 205, rowY, { width: valueWidth });
        rowY += 27;
      }

      this.drawSignatureAndStamp(doc, settings);
    });
  }

  async generateRecommendationPdfBuffer(
    rec: ChristianRecommendation,
    settings: ChurchSettings,
  ): Promise<Buffer> {
    return this.buildPdf((doc) => {
      const pageWidth = doc.page.width;
      const christian = rec.christian;
      let y = this.drawDocumentChrome(
        doc,
        settings,
        'CHRISTIAN RECOMMENDATION LETTER',
      );

      y += 22;
      doc
        .font('Helvetica-Bold')
        .fontSize(10)
        .fillColor('#475569')
        .text(`Reference No.: ${rec.recommendationNumber}`, 68, y)
        .text(`Issue Date: ${this.formatDate(rec.issueDate)}`, 68, y, {
          align: 'right',
          width: pageWidth - 136,
        });

      y = doc.y + 18;
      doc
        .font('Helvetica-Bold')
        .fontSize(11)
        .fillColor('#0f172a')
        .text(`To: ${rec.recipientName}`, 68, y);

      y = doc.y + 8;
      doc
        .font('Helvetica-Bold')
        .fontSize(11)
        .fillColor('#1e3a5f')
        .text(`Subject: Recommendation for ${christian.firstName} ${christian.lastName} (${rec.purpose})`, 68, y, {
          width: pageWidth - 136,
        });

      y = doc.y + 16;
      doc
        .font('Helvetica')
        .fontSize(11)
        .fillColor('#1e293b')
        .text(rec.content, 68, y, {
          width: pageWidth - 136,
          align: 'justify',
          lineGap: 5,
        });

      y = doc.y + 20;
      const boxLeft = 68;
      const boxWidth = pageWidth - 136;
      doc
        .roundedRect(boxLeft, y, boxWidth, 108, 6)
        .fillAndStroke('#f8fafc', '#cbd5e1');

      const hasPortrait = this.drawMemberPortrait(
        doc,
        christian.profilePictureUrl,
        boxLeft + boxWidth - 88,
        y + 14,
        68,
        80,
      );

      const metaRows: [string, string][] = [
        ['Member Reg. No.', christian.registrationNumber],
        ['Assigned Homecell', christian.homecell?.name || 'Unassigned'],
        [
          'Valid Until',
          rec.validUntil ? this.formatDate(rec.validUntil) : 'No fixed expiration',
        ],
      ];

      let rowY = y + 18;
      const valueWidth = hasPortrait ? boxWidth - 295 : boxWidth - 210;
      for (const [label, value] of metaRows) {
        doc
          .font('Helvetica-Bold')
          .fontSize(10)
          .fillColor('#475569')
          .text(label, boxLeft + 20, rowY, { width: 155 });
        doc
          .font('Helvetica')
          .fontSize(10)
          .fillColor('#0f172a')
          .text(value, boxLeft + 180, rowY, { width: valueWidth });
        rowY += 26;
      }

      this.drawSignatureAndStamp(doc, settings);
    });
  }

  async generateMarriagePdfBuffer(
    cert: MarriageCertificate,
    settings: ChurchSettings,
  ): Promise<Buffer> {
    return this.buildPdf((doc) => {
      const pageWidth = doc.page.width;
      const christian = cert.christian;
      let y = this.drawDocumentChrome(
        doc,
        settings,
        'CERTIFICATE OF HOLY MATRIMONY',
      );

      y += 20;
      doc
        .font('Helvetica-Oblique')
        .fontSize(11.5)
        .fillColor('#4a5568')
        .text('This is to officially certify that in the presence of God and witnesses', 55, y, {
          align: 'center',
          width: pageWidth - 110,
        });

      y = doc.y + 14;
      doc
        .font('Helvetica-Bold')
        .fontSize(21)
        .fillColor('#0f172a')
        .text(`${christian.firstName} ${christian.lastName}`, 55, y, {
          align: 'center',
          width: pageWidth - 110,
        });

      y = doc.y + 6;
      doc
        .font('Helvetica-Oblique')
        .fontSize(12)
        .fillColor('#c59b27')
        .text('&', 55, y, { align: 'center', width: pageWidth - 110 });

      y = doc.y + 6;
      doc
        .font('Helvetica-Bold')
        .fontSize(21)
        .fillColor('#0f172a')
        .text(cert.spouseFullName, 55, y, {
          align: 'center',
          width: pageWidth - 110,
        });

      y = doc.y + 12;
      doc
        .font('Helvetica')
        .fontSize(11)
        .fillColor('#334155')
        .text(
          'were united in Holy Matrimony according to the rites and liturgy of the Anglican Church.',
          70,
          y,
          { align: 'center', width: pageWidth - 140 },
        );

      y = doc.y + 22;
      const boxLeft = 68;
      const boxWidth = pageWidth - 136;
      doc
        .roundedRect(boxLeft, y, boxWidth, 210, 6)
        .fillAndStroke('#f8fafc', '#cbd5e1');

      const hasPortrait = this.drawMemberPortrait(
        doc,
        christian.profilePictureUrl,
        boxLeft + boxWidth - 96,
        y + 18,
        76,
        92,
      );

      const rows: [string, string][] = [
        ['Marriage Certificate No.', cert.certificateNumber],
        ['Christian Reg. No.', christian.registrationNumber],
        ['Date of Marriage', this.formatDate(cert.marriageDate)],
        ['Place of Marriage', cert.marriagePlace],
        ['Officiating Minister', cert.officiatingMinister],
        ['First Witness', cert.witnessOneName],
        ['Second Witness', cert.witnessTwoName],
      ];

      let rowY = y + 16;
      const valueWidth = hasPortrait ? boxWidth - 335 : boxWidth - 244;
      for (const [label, value] of rows) {
        doc
          .font('Helvetica-Bold')
          .fontSize(10)
          .fillColor('#475569')
          .text(label, boxLeft + 24, rowY, { width: 175 });
        doc
          .font('Helvetica')
          .fontSize(10)
          .fillColor('#0f172a')
          .text(value, boxLeft + 205, rowY, { width: valueWidth });
        rowY += 26;
      }

      this.drawSignatureAndStamp(
        doc,
        settings,
        cert.officiatingMinister,
        'Officiating Minister',
      );
    });
  }
}
