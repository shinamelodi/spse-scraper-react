// services/export/csvExport.js
export const csvExport = {
  exportVendorResults(data, vendorName, tahun, mode) {
    const headers = [
      'No', 'Tahun', 'LPSE', 'Kode Tender', 'Nama Paket', 
      'Pemenang', 'Nilai Pagu', 'Tanggal', 'Satuan Kerja', 'Confidence'
    ];

    const csvData = data.map((item, index) => [
      index + 1,
      item.tahun || tahun,
      item.lpse_nama || item.lpse,
      item.kode_tender,
      `"${item.nama_paket}"`,
      `"${item.nama_pemenang || item.rekanan || vendorName}"`,
      item.nilai_pagu || item.pagu,
      item.tanggal || tahun,
      `"${item.satuan_kerja || ''}"`,
      item.confidence || 'medium'
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `vendor-${vendorName.replace(/\s+/g, '-')}-${tahun}-${mode}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },

  exportPackageResults(data, keyword, tahun) {
    const headers = [
      'No', 'Tahun', 'LPSE', 'Kode Tender', 'Nama Paket', 
      'Nilai Pagu', 'Tanggal', 'Satuan Kerja', 'Metode Pengadaan'
    ];

    const csvData = data.map((item, index) => [
      index + 1,
      item.tahun || tahun,
      item.lpse_nama || item.lpse,
      item.kode_tender,
      `"${item.nama_paket}"`,
      item.nilai_pagu || item.pagu,
      item.tanggal || tahun,
      `"${item.satuan_kerja || ''}"`,
      item.metode_pengadaan || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `paket-${keyword.replace(/\s+/g, '-')}-${tahun}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
};