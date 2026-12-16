
import { useRef, useState } from 'react';
import {
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';

import { analyzePOS } from '../services/apiService';

function UploadPage({
  onAnalysisReady,
  analysisData,
  uploadedFileName,
}) {
  const inputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  async function handleFile(file) {
    if (!file) return;

    setError('');

    const allowedExtensions = ['csv', 'xlsx', 'xls'];
    const extension = file.name.split('.').pop()?.toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      setStatus('error');
      setError('Format file harus CSV, XLSX, atau XLS.');
      return;
    }

    if (file.size === 0) {
      setStatus('error');
      setError('File yang dipilih kosong.');
      return;
    }

    setSelectedFile(file);
    setStatus('idle');
  }

  function handleInputChange(event) {
    handleFile(event.target.files?.[0]);
    event.target.value = '';
  }

  function handleDrop(event) {
    event.preventDefault();
    handleFile(event.dataTransfer.files?.[0]);
  }

  async function handleUpload() {
    if (!selectedFile || status === 'loading') return;

    setStatus('loading');
    setError('');

    try {
      const result = await analyzePOS(selectedFile);

      if (result.status !== 'success') {
        throw new Error('Analisis belum berhasil. Silakan coba kembali.');
      }

      onAnalysisReady(result, selectedFile.name);
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setError(err.message || 'Gagal menghubungi layanan analisis.');
    }
  }

  function clearFile() {
    if (status === 'loading') return;

    setSelectedFile(null);
    setStatus('idle');
    setError('');
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Upload Transaksi</h1>
          <p>
            Unggah data transaksi Yaboo Kopi untuk dianalisis
            oleh sistem.
          </p>
        </div>
      </div>

      <div className="content-card upload-card">
        <div className="section-heading">
          <h3>Unggah File Transaksi POS</h3>
        </div>

        <div
          className="upload-area"
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleDrop}
        >
          <div className="upload-icon">
            <Upload size={30} />
          </div>

          <h3>Pilih file transaksi kamu</h3>
          <p>Tarik file ke sini atau pilih dari perangkat.</p>

          <button
            type="button"
            className="primary-button"
            disabled={status === 'loading'}
            onClick={() => inputRef.current?.click()}
          >
            Pilih File
          </button>

          <input
            ref={inputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            hidden
            disabled={status === 'loading'}
            onChange={handleInputChange}
          />

          <span className="upload-hint">
            CSV, XLSX, XLS
          </span>
        </div>

        {selectedFile && (
          <div className="upload-result">
            <div className="result-header">
              <div className="result-file">
                <FileSpreadsheet size={24} />

                <div>
                  <strong>{selectedFile.name}</strong>
                  <p>
                    {(selectedFile.size / 1024).toFixed(2)} KB
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="icon-button"
                onClick={clearFile}
                disabled={status === 'loading'}
                title="Hapus file"
              >
                <X size={19} />
              </button>
            </div>

            <button
              type="button"
              className="primary-button"
              onClick={handleUpload}
              disabled={status === 'loading'}
            >
              {status === 'loading'
                ? 'Sedang menganalisis...'
                : 'Analisis Data POS'}
            </button>
          </div>
        )}

        {status === 'loading' && (
          <div className="status-message">
            <span className="loader" />
            <span>
              File transaksi sedang diunggah dan dianalisis.
              Proses ini mungkin membutuhkan waktu beberapa saat...
            </span>
          </div>
        )}

        {status === 'error' && (
          <div className="status-message error-message">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {status === 'success' && (
          <div className="success-message">
            <CheckCircle2 size={19} />
            Analisis berhasil diselesaikan.
            Hasilnya sudah tersedia di Dashboard.
          </div>
        )}

        {analysisData && (
          <div className="transaction-status success">
            <span className="transaction-status-dot" />

            <div>
              <strong>
                Analisis terakhir: {uploadedFileName}
              </strong>

              <p>
                Total omzet: Rp{' '}
                {Number(
                  analysisData.total_omset_periode || 0,
                ).toLocaleString('id-ID')}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default UploadPage;
