import React from 'react';
import { Button, Dropdown } from 'react-bootstrap';
import { saveAs } from 'file-saver';

const ExportButton = ({ onExportCSV, onExportExcel, onExportJSON, data, filename, disabled, tooltip }) => {
  const exportData = (format) => {
    if (!data || data.length === 0) {
      alert('Tidak ada data untuk diexport');
      return;
    }

    let content = '';
    let fileExtension = '';
    let mimeType = '';

    switch (format) {
      case 'csv':
        // Convert data to CSV
        const headers = Object.keys(data[0]).join(',');
        const rows = data.map(item => 
          Object.values(item).map(value => {
            // Handle special characters and commas
            if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
              return `"${value.replace(/"/g, '""')}"`;
            }
            return value;
          }).join(',')
        ).join('\n');
        content = `${headers}\n${rows}`;
        fileExtension = 'csv';
        mimeType = 'text/csv;charset=utf-8;';
        break;

      case 'json':
        content = JSON.stringify(data, null, 2);
        fileExtension = 'json';
        mimeType = 'application/json';
        break;

      case 'excel':
        // Simple tab-separated for Excel
        const excelHeaders = Object.keys(data[0]).join('\t');
        const excelRows = data.map(item => 
          Object.values(item).join('\t')
        ).join('\n');
        content = `${excelHeaders}\n${excelRows}`;
        fileExtension = 'xls';
        mimeType = 'application/vnd.ms-excel;charset=utf-8';
        break;

      default:
        return;
    }

    const blob = new Blob([content], { type: mimeType });
    saveAs(blob, `${filename || 'export'}-${new Date().toISOString().split('T')[0]}.${fileExtension}`);
  };

  const handleExport = async (format) => {
    try {
      if (onExportCSV && format === 'csv') {
        await onExportCSV();
      } else if (onExportExcel && format === 'excel') {
        await onExportExcel();
      } else if (onExportJSON && format === 'json') {
        await onExportJSON();
      } else {
        exportData(format);
      }
    } catch (error) {
      console.error('Export error:', error);
      alert('Gagal mengexport data');
    }
  };

  return (
    <Dropdown>
      <Dropdown.Toggle 
        variant="success" 
        id="dropdown-export"
        disabled={disabled}
        title={tooltip || "Export Data"}
      >
        <i className="fas fa-download me-1"></i>
        Export
      </Dropdown.Toggle>

      <Dropdown.Menu>
        <Dropdown.Item onClick={() => handleExport('csv')}>
          <i className="fas fa-file-csv text-success me-2"></i>
          CSV (.csv)
        </Dropdown.Item>
        <Dropdown.Item onClick={() => handleExport('excel')}>
          <i className="fas fa-file-excel text-primary me-2"></i>
          Excel (.xls)
        </Dropdown.Item>
        <Dropdown.Item onClick={() => handleExport('json')}>
          <i className="fas fa-file-code text-warning me-2"></i>
          JSON (.json)
        </Dropdown.Item>
        <Dropdown.Divider />
        <Dropdown.Header>
          <small className="text-muted">Format file</small>
        </Dropdown.Header>
      </Dropdown.Menu>
    </Dropdown>
  );
};

export default ExportButton;