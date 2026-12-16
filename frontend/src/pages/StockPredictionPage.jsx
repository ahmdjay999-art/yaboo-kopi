
import {
  Package,
  ShoppingCart,
  CalendarDays,
  Wallet,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';

const currency = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const number = (value) =>
  new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const cardStyle = {
  background: '#fff',
  border: '1px solid #eee8e2',
  borderRadius: 14,
  padding: 20,
};

function StockPredictionPage({ analysis }) {
  if (!analysis) {
    return (
      <div>
        <h1>Prediksi Kebutuhan Bahan</h1>
        <p style={{ color: '#777' }}>
          Proyeksi kebutuhan belanja berdasarkan hasil analisis
          data transaksi.
        </p>

        <div style={{ ...cardStyle, textAlign: 'center', padding: 45 }}>
          <Package size={38} color="#d97736" />
          <h3>Belum ada hasil prediksi</h3>
          <p style={{ color: '#777' }}>
            Unggah data transaksi POS untuk memperoleh prediksi
            kebutuhan bahan baku 7 hari.
          </p>
        </div>
      </div>
    );
  }

  const items = analysis.prediksi_kebutuhan_bahan || [];
  const advice = analysis.rekomendasi_ai || {};

  const priorityColor = (status) => {
    switch ((status || '').toLowerCase()) {
      case 'tinggi':
        return { background: '#fee2e2', color: '#b91c1c' };
      case 'sedang':
        return { background: '#fef3c7', color: '#92400e' };
      case 'aman':
        return { background: '#dcfce7', color: '#166534' };
      default:
        return { background: '#f1f5f9', color: '#475569' };
    }
  };

  const priorityIcon = (status) => {
    switch ((status || '').toLowerCase()) {
      case 'tinggi':
        return <AlertTriangle size={15} />;
      case 'aman':
        return <CheckCircle2 size={15} />;
      default:
        return <Package size={15} />;
    }
  };

  const priorityCount = (status) =>
    items.filter(
      (item) => (item.status_prioritas || '').toLowerCase() === status,
    ).length;

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <header>
        <span style={{ color: '#d97736', fontSize: 12, fontWeight: 700 }}>
          PERENCANAAN STOK
        </span>

        <h1 style={{ margin: '7px 0' }}>
          Prediksi Kebutuhan Bahan
        </h1>

        <p style={{ color: '#777', margin: 0 }}>
          Proyeksi kebutuhan belanja bahan baku untuk 7 hari
          mendatang berdasarkan data transaksi.
        </p>
      </header>

      <section style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: 15,
      }}>
        {[
          {
            label: 'Prioritas Tinggi',
            value: priorityCount('tinggi'),
            icon: AlertTriangle,
            color: '#dc2626',
          },
          {
            label: 'Prioritas Sedang',
            value: priorityCount('sedang'),
            icon: Package,
            color: '#d97706',
          },
          {
            label: 'Status Aman',
            value: priorityCount('aman'),
            icon: CheckCircle2,
            color: '#16a34a',
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <article key={stat.label} style={cardStyle}>
              <Icon color={stat.color} size={23} />
              <p style={{ color: '#777', fontSize: 13 }}>
                {stat.label}
              </p>
              <h2 style={{ margin: 0 }}>{stat.value} bahan</h2>
            </article>
          );
        })}
      </section>

      <section style={cardStyle}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Package color="#d97736" size={23} />

          <div>
            <h2 style={{ fontSize: 18, margin: 0 }}>
              Prediksi Kebutuhan Belanja 7 Hari (ML)
            </h2>

            <p style={{ color: '#888', fontSize: 13 }}>
              Estimasi kebutuhan bahan berdasarkan pola transaksi dan resep.
            </p>
          </div>
        </div>

        {items.length === 0 ? (
          <p>Data prediksi bahan baku belum tersedia.</p>
        ) : (
          <div style={{ overflowX: 'auto', marginTop: 20 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 580 }}>
              <thead>
                <tr>
                  {[
                    'Nama Bahan',
                    'Prediksi Kebutuhan',
                    'Estimasi Biaya Satuan',
                    'Prioritas',
                  ].map((label) => (
                    <th key={label} style={thStyle}>{label}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {items.map((item, index) => {
                  const badge = priorityColor(item.status_prioritas);

                  return (
                    <tr key={`${item.nama_bahan}-${index}`}>
                      <td style={tdStyle}>
                        <strong>{item.nama_bahan}</strong>
                      </td>

                      <td style={tdStyle}>
                        {number(item.stok_prediksi_7_hari)} {item.satuan}
                      </td>

                      <td style={tdStyle}>
                        {currency(item.estimasi_biaya_satuan)}
                      </td>

                      <td style={tdStyle}>
                        <span style={{
                          ...badge,
                          padding: '6px 10px',
                          borderRadius: 20,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          fontSize: 12,
                          fontWeight: 600,
                        }}>
                          {priorityIcon(item.status_prioritas)}
                          {item.status_prioritas}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <p style={{
          color: '#888',
          fontSize: 12,
          marginTop: 18,
          lineHeight: 1.6,
        }}>
          Catatan: angka di atas merupakan prediksi kebutuhan belanja,
          bukan jumlah stok aktual yang tersedia di gudang.
        </p>
      </section>

      <section style={cardStyle}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <ShoppingCart color="#d97736" size={23} />
          <h2 style={{ fontSize: 18, margin: 0 }}>
            Estimasi Anggaran Pengadaan
          </h2>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: 16,
          marginTop: 20,
        }}>
          <div style={{ background: '#fff7ed', padding: 18, borderRadius: 12 }}>
            <Wallet color="#d97736" />
            <p style={{ color: '#777', fontSize: 13 }}>
              Total Anggaran Estimasi
            </p>
            <h2 style={{ fontSize: 21 }}>
              {advice.total_anggaran_estimasi == null
                ? 'Tidak tersedia'
                : currency(advice.total_anggaran_estimasi)}
            </h2>
          </div>

          <div style={{ background: '#f0fdf4', padding: 18, borderRadius: 12 }}>
            <TrendingDown color="#16a34a" />
            <p style={{ color: '#777', fontSize: 13 }}>
              Potensi Hemat Grosir
            </p>
            <h2 style={{ fontSize: 21 }}>
              {advice.potensi_hemat_grosir == null
                ? 'Tidak tersedia'
                : currency(advice.potensi_hemat_grosir)}
            </h2>
          </div>
        </div>
      </section>

      <section style={cardStyle}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <CalendarDays color="#d97736" size={23} />
          <h2 style={{ fontSize: 18, margin: 0 }}>
            Jadwal Belanja yang Disarankan
          </h2>
        </div>

        {advice.jadwal_belanja_disarankan?.length ? (
          <div style={{ display: 'grid', gap: 12, marginTop: 18 }}>
            {advice.jadwal_belanja_disarankan.map((schedule, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  gap: 12,
                  alignItems: 'center',
                  padding: 14,
                  background: '#faf8f5',
                  borderRadius: 10,
                }}
              >
                <span style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  background: '#fce7d7',
                  color: '#b85b22',
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 700,
                  flexShrink: 0,
                }}>
                  {index + 1}
                </span>
                <span>{schedule}</span>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: '#888' }}>
            Jadwal belanja belum tersedia.
          </p>
        )}
      </section>

      {advice.catatan_strategis && (
        <section style={cardStyle}>
          <h2 style={{ fontSize: 18, marginTop: 0 }}>
            Catatan Strategis AI
          </h2>
          <p style={{ color: '#555', lineHeight: 1.8 }}>
            {advice.catatan_strategis}
          </p>
        </section>
      )}
    </div>
  );
}

const thStyle = {
  textAlign: 'left',
  padding: '12px 10px',
  borderBottom: '1px solid #eee',
  color: '#777',
  fontSize: 12,
  whiteSpace: 'nowrap',
};

const tdStyle = {
  padding: '14px 10px',
  borderBottom: '1px solid #f1eee9',
  fontSize: 13,
};

export default StockPredictionPage;
