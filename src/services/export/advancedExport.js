// frontend/src/services/export/advancedExport.js
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export class AdvancedExportService {
  static async exportToExcel(data, filename, options = {}) {
    const {
      sheetName = 'Data',
      columns = null,
      formatting = true
    } = options;

    // Prepare data for export
    let exportData = data;
    if (columns) {
      exportData = data.map(row => {
        const newRow = {};
        columns.forEach(col => {
          newRow[col.header] = row[col.key];
        });
        return newRow;
      });
    }

    // Create workbook
    const ws = XLSX.utils.json_to_sheet(exportData);
    
    // Apply formatting if needed
    if (formatting) {
      ws['!cols'] = columns ? columns.map(() => ({ wch: 20 })) : [{ wch: 20 }];
    }
    
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    
    // Generate and save
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    saveAs(new Blob([wbout], { type: 'application/octet-stream' }), `${filename}.xlsx`);
  }

  static async exportToPDF(data, filename, options = {}) {
    const {
      title = 'Data Export',
      columns = null,
      orientation = 'landscape'
    } = options;

    const doc = new jsPDF({
      orientation: orientation,
      unit: 'mm',
      format: 'a4'
    });

    // Add title
    doc.setFontSize(18);
    doc.text(title, 14, 22);
    doc.setFontSize(11);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 32);

    // Prepare table data
    let tableData = data;
    let tableColumns = columns;

    if (!tableColumns && data.length > 0) {
      tableColumns = Object.keys(data[0]).map(key => ({
        header: key.toUpperCase(),
        dataKey: key
      }));
    }

    if (!tableData || tableData.length === 0) {
      doc.text('No data available', 14, 50);
    } else {
      // Add table
      doc.autoTable({
        startY: 40,
        head: [tableColumns.map(col => col.header)],
        body: tableData.map(row => 
          tableColumns.map(col => row[col.dataKey] || '')
        ),
        theme: 'grid',
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { fillColor: [41, 128, 185], textColor: 255 }
      });
    }

    // Save PDF
    doc.save(`${filename}.pdf`);
  }

  static async exportToCSV(data, filename, columns = null) {
    let exportData = data;
    if (columns) {
      exportData = data.map(row => {
        const newRow = {};
        columns.forEach(col => {
          newRow[col.header] = row[col.key];
        });
        return newRow;
      });
    }

    const headers = columns ? columns.map(col => col.header) : Object.keys(exportData[0] || {});
    const csvRows = [
      headers.join(','),
      ...exportData.map(row => 
        headers.map(header => 
          JSON.stringify(row[header] || '').replace(/,/g, ';')
        ).join(',')
      )
    ];

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, `${filename}.csv`);
  }

  static async exportReport(reportData, format = 'excel') {
    const {
      data,
      metadata,
      filename = `report_${Date.now()}`
    } = reportData;

    switch (format) {
      case 'excel':
        return this.exportToExcel(data, filename, {
          sheetName: metadata.title,
          columns: metadata.columns
        });
      case 'pdf':
        return this.exportToPDF(data, filename, {
          title: metadata.title,
          columns: metadata.columns
        });
      case 'csv':
        return this.exportToCSV(data, filename, metadata.columns);
      default:
        throw new Error(`Unsupported format: ${format}`);
    }
  }
}