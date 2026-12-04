
import {
  TrendingUp,
  Wallet,
  CircleDollarSign,
  Package,
} from 'lucide-react';

import StatCard from '../components/StatCard';

function DashboardPage({ fileData }) {
  const hasData = fileData && fileData.rows.length > 0;

  const stats = [
    {
      title: 'Total Penjualan',
      value: '—',
      description: 'Menunggu hasil analisis',
      icon: TrendingUp,
    },
    {
      title: 'Total Pengeluaran',
      value: '—',
      description: 'Menunggu hasil analisis',
      icon: Wallet,
    },
    {
      title: 'Estimasi Keuntungan',
      value: '—',
      description: 'Menunggu hasil analisis',
      icon: CircleDollarSign,
    },
    {
      title: 'Status Stok',
      value: '—',
      description: 'Menunggu prediksi stok',
      icon: Package,
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Ringkasan performa bisnis Yaboo Kopi.</p>
        </div>
      </div>

      <div className="welcome-card">
        <div>
          <span className="welcome-label">SELAMAT DATANG</span>
          <h2>Yaboo Kopi Analytics</h2>
          <p>
            Pantau penjualan, keuangan, dan kebutuhan stok
            bisnis dalam satu tempat.
          </p>
        </div>
      </div>

      <div className="section-heading">
        <h3>Ringkasan Bisnis</h3>
        <span>Data analitik</span>
      </div>

      <div className="stats-grid">
        {stats.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            description={stat.description}
          />
        ))}
      </div>

      <div className="content-card">
        <div className="section-heading">
          <h3>Data Transaksi</h3>
        </div>

        {hasData ? (
          <div className="data-info">
            <div className="success-indicator" />
            <div>
              <strong>{fileData.fileName}</strong>
              <p>
                {fileData.rows.length} baris data berhasil dibaca.
              </p>
            </div>
          </div>
        ) : (
          <div className="empty-state">
            <TrendingUp size={32} />
            <strong>Belum ada data transaksi</strong>
            <p>Silakan unggah file CSV untuk memulai.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default DashboardPage;
