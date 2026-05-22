import prisma from '@/lib/prisma';
import ExcelJS from 'exceljs';
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const filter = searchParams.get('filter') || 'today';

  let startDate = new Date();
  let endDate = null;
  startDate.setHours(0, 0, 0, 0);

  if (filter === 'yesterday') {
    startDate.setDate(startDate.getDate() - 1);
    endDate = new Date(startDate);
    endDate.setHours(23, 59, 59, 999);
  } else if (filter === 'month') {
    startDate.setDate(1);
  } else if (filter === 'year') {
    startDate.setMonth(0, 1);
  }

  const dateFilter = { gte: startDate };
  if (endDate) {
    dateFilter.lte = endDate;
  }

  const sales = await prisma.sale.findMany({
    where: {
      date: dateFilter,
    },
    orderBy: {
      date: 'asc',
    },
  });

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Rekap Penjualan');

  // Set Column Widths (A, B, C, D, E)
  worksheet.getColumn(1).width = 10; // NO
  worksheet.getColumn(2).width = 25; // Tanggal
  worksheet.getColumn(3).width = 20; // Omset
  worksheet.getColumn(4).width = 20; // Laba Kotor
  worksheet.getColumn(5).width = 20; // Laba Bersih

  // Add Brand Header (Logo & UMKM Name)
  worksheet.getRow(2).height = 40;
  worksheet.getRow(3).height = 20;

  // Add Title (Muka Coffee)
  worksheet.mergeCells('B2:E2');
  const titleCell = worksheet.getCell('B2');
  titleCell.value = 'MUKA COFFEE';
  titleCell.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FF2D3748' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left' };

  // Add Subtitle
  worksheet.mergeCells('B3:E3');
  const subtitleCell = worksheet.getCell('B3');
  const periodText = filter === 'today' ? 'Hari Ini' : filter === 'yesterday' ? 'Kemarin' : filter === 'month' ? 'Bulan Ini' : 'Tahun Ini';
  subtitleCell.value = `Laporan Rekapitulasi Penjualan - Periode: ${periodText}`;
  subtitleCell.font = { name: 'Arial', size: 10, italic: true, color: { argb: 'FF718096' } };
  subtitleCell.alignment = { vertical: 'middle', horizontal: 'left' };

  // Add Logo image on column A, Row 2 (tl: top-left coordinates inside cells)
  const logoPath = path.join(process.cwd(), 'public', 'image.png');
  if (fs.existsSync(logoPath)) {
    const logoImageId = workbook.addImage({
      buffer: fs.readFileSync(logoPath),
      extension: 'png',
    });

    worksheet.addImage(logoImageId, {
      tl: { col: 0.15, row: 1.1 }, // Column A (0), Row 2 (1)
      ext: { width: 50, height: 40 }
    });
  }

  // Add Table Headers on Row 5
  const headerRow = worksheet.getRow(5);
  headerRow.values = ['NO', 'Tanggal', 'Omset', 'Laba Kotor', 'Laba Bersih'];
  headerRow.height = 25;
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4F81BD' },
    };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFD3D3D3' } },
      left: { style: 'thin', color: { argb: 'FFD3D3D3' } },
      bottom: { style: 'thin', color: { argb: 'FFD3D3D3' } },
      right: { style: 'thin', color: { argb: 'FFD3D3D3' } },
    };
  });

  // Add Data starting from Row 6
  sales.forEach((sale, index) => {
    const row = worksheet.addRow([
      index + 1,
      sale.date.toLocaleString('id-ID'),
      sale.omset,
      sale.labaKotor,
      sale.labaBersih,
    ]);
    row.height = 20;
    row.eachCell((cell, colIndex) => {
      // Alignments based on data type
      if (colIndex === 1) {
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
      } else if (colIndex === 2) {
        cell.alignment = { horizontal: 'left', vertical: 'middle' };
      } else {
        cell.alignment = { horizontal: 'right', vertical: 'middle' };
      }
      
      // Gray thin borders for clean layout
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFD3D3D3' } },
        left: { style: 'thin', color: { argb: 'FFD3D3D3' } },
        bottom: { style: 'thin', color: { argb: 'FFD3D3D3' } },
        right: { style: 'thin', color: { argb: 'FFD3D3D3' } },
      };
    });
  });

  // Format currency on Columns 3, 4, and 5 (Omset, Laba Kotor, Laba Bersih)
  worksheet.getColumn(3).numFmt = 'Rp #,##0';
  worksheet.getColumn(4).numFmt = 'Rp #,##0';
  worksheet.getColumn(5).numFmt = 'Rp #,##0';

  const buffer = await workbook.xlsx.writeBuffer();

  return new Response(buffer, {
    status: 200,
    headers: {
      'Content-Disposition': `attachment; filename="Rekap_Penjualan_${filter}.xlsx"`,
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    },
  });
}
