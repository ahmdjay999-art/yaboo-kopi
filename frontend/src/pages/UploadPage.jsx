
import { useRef, useState } from 'react';
import {
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';

import { parseCSV } from '../services/csvParser';

function UploadPage({ onFileUploaded }) {
  const inputRef = useRef(null);

  const [fileData, setFileData] = useState(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  async function handleFile(file) {
    if (!file) return;

    setError('');
    setFileData(null);

    if (!file.name.toLowerCase().endsWith('.csv')) {
      setStatus('error');
      setError('Format file harus CSV.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setStatus('error');
      setError('Ukuran file maksimal 10 MB.');
      return;
    }

    setStatus('loading');

    try {
      const text = await file.text();
      const parsed = parseCSV(text);

      if (parsed.headers.length === 0 || parsed.rows.length === 0) {
        throw new Error('File CSV tidak memiliki data yang dapat dibaca.');
      }

      const result = {
        fileName: file.name,
        headers: parsed.headers,
        rows: parsed.rows,
      };

      setFileData(result);
      setStatus('success');
      onFileUploaded(result);
    } catch (err) {
      setStatus('error');
      setError(err.message || 'Gagal membaca file CSV.');
    }
  }

  function handleInputChange(event) {
    handleFile(event.target.files?.[0]);
    event.target.value = '';
  }

  function handleDrop(event) {
    event.preventDefault();
    handleFile(event.dataTransfer.files?.[0]);
  }

  function clearFile() {
    setFileData(null);
    setStatus('idle');
    setError('');
    onFileUploaded(null);
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Upload Transaksi</h1>
          <p>Unggah data transaksi Yaboo Kopi dalam format CSV.</p>
        </div>
      </div>

      <div className="content-card upload-card">
        <div className="section-heading">
          <h3>Unggah File CSV</h3>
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
            className="primary-button"
            onClick={() => inputRef.current?.click()}
          >
            Pilih File CSV
          </button>

          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            hidden
            onChange={handleInputChange}
          />

          <span className="upload-hint">
            Format CSV · Maksimal 10 MB
          </span>
        </div>

        {status === 'loading' && (
          <div className="status-message">
            <span className="loader" />
            Sedang membaca file CSV...
          </div>
        )}

        {status === 'error' && (
          <div className="status-message error-message">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {status === 'success' && fileData && (
          <div className="upload-result">
            <div className="result-header">
              <div className="result-file">
                <FileSpreadsheet size={24} />
                <div>
                  <strong>{fileData.fileName}</strong>
                  <p>{fileData.rows.length} baris data</p>
                </div>
              </div>

              <button
                className="icon-button"
                onClick={clearFile}
                title="Hapus file"
              >
                <X size={19} />
              </button>
            </div>

            <div className="success-message">
              <CheckCircle2 size={19} />
              File berhasil dibaca dan siap untuk diintegrasikan.
            </div>

            <div className="preview-heading">
              <h3>Preview Data</h3>
              <span>
                Menampilkan {Math.min(fileData.rows.length, 5)} baris pertama
              </span>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    {fileData.headers.map((header, index) => (
                      <th key={index}>{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {fileData.rows.slice(0, 5).map((row, index) => (
                    <tr key={index}>
                      {row.map((cell, cellIndex) => (
                        <td key={cellIndex}>{cell || '—'}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default UploadPage;
