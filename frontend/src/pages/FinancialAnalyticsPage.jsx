
import {
  TrendingUp,
  CircleDollarSign,
  Receipt,
  ShoppingBag,
  ShieldCheck,
  BarChart3,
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
  background: '#ffffff',
  border: '1px solid #eee8e2',
  borderRadius: 14,
  padding: 20,
  minWidth: 0,
};

const thStyle = {
  textAlign: 'left',
  padding: '12px 10px',
  borderBottom: '1px solid #eee',
  color: '#777',
  fontSize: 12,
  whiteSpace: 'nowrap',
};

const tdStyle = {
  padding: '13px 10px',
  borderBottom: '1px solid #f1eee9',
  fontSize: 13,
};

function EmptyState() {
  return (
    <div style={{ ...cardStyle, textAlign: 'center', padding: 45 }}>
      <BarChart3 size={38} color="#d97736" />

      <h3>Belum ada data analisis</h3>

      <p style={{ color: '#777' }}>
        Unggah file transaksi POS terlebih dahulu untuk
        melihat analitik keuangan.
      </p>
    </div>
  );
}

function FinancialAnalyticsPage({ analysis }) {
  if (!analysis) {
    return (
      <div>
        <h1>Analitik Keuangan</h1>

        <p style={{ color: '#777' }}>
          Analisis performa keuangan berdasarkan transaksi POS.
        </p>

        <EmptyState />
      </div>
    );
  }

  const trends = analysis.tren_penjualan || [];
  const menus = analysis.top_menu || [];
  const payments = analysis.metode_pembayaran || [];

  const totalTransactions = trends.reduce(
    (sum, item) =>
      sum + (Number(item.jumlah_transaksi) || 0),
    0,
  );

  const maxRevenue = Math.max(
    ...trends.map((item) => Number(item.total_omset) || 0),
    1,
  );

  const metrics = [
    {
      title: 'Total Omzet',
      value: currency(analysis.total_omset_periode),
      icon: TrendingUp,
      color: '#d97736',
    },
    {
      title: 'Estimasi Laba Kotor',
      value: analysis.total_laba_bersih == null
        ? 'Tidak tersedia'
        : currency(analysis.total_laba_bersih),
      subtitle: 'Omset - HPP Bahan Baku',
      icon: CircleDollarSign,
      color: '#27845a',
    },
    {
      title: 'Rata-rata Omzet Harian',
      value: currency(analysis.rata_rata_harian),
      icon: Receipt,
      color: '#5579bc',
    },
    {
      title: 'Total Transaksi',
      value: number(totalTransactions),
      icon: ShoppingBag,
      color: '#8b68b5',
    },
  ];

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      {/* PAGE HEADER */}
      <header>
        <span
          style={{
            color: '#d97736',
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          BUSINESS INTELLIGENCE
        </span>

        <h1 style={{ margin: '7px 0' }}>
          Analitik Keuangan
        </h1>

        <p style={{ color: '#777', margin: 0 }}>
          Analisis omzet dan performa transaksi berdasarkan
          data POS Yaboo Kopi.
        </p>
      </header>

      {/* FINANCIAL SUMMARY */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: 16,
        }}
      >
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <article key={metric.title} style={cardStyle}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span style={{ color: '#777', fontSize: 13 }}>
                  {metric.title}
                </span>

                <Icon color={metric.color} size={21} />
              </div>

              <h2
                style={{
                  fontSize: 21,
                  margin: '16px 0 5px',
                  overflowWrap: 'anywhere',
                }}
              >
                {metric.value}
              </h2>

              {metric.subtitle && (
                <small style={{ color: '#888' }}>
                  {metric.subtitle}
                </small>
              )}
            </article>
          );
        })}
      </section>

      {/* TWO COLUMN ANALYTICS LAYOUT */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          alignItems: 'start',
          gap: 18,
        }}
      >
        {/* LEFT: SALES TREND */}
        <article
          style={{
            ...cardStyle,
            minWidth: 0,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 10,
            }}
          >
            <div>
              <h2 style={{ fontSize: 17, margin: '0 0 6px' }}>
                Tren Penjualan Harian
              </h2>

              <p style={{ color: '#888', fontSize: 12, margin: 0 }}>
                Omzet dan jumlah transaksi per tanggal.
              </p>
            </div>

            <TrendingUp
              color="#d97736"
              size={21}
              style={{ flexShrink: 0 }}
            />
          </div>

          <div
            style={{
              marginTop: 20,
              padding: '12px 10px',
              background: '#faf8f5',
              borderRadius: 10,
            }}
          >
            <span style={{ color: '#888', fontSize: 12 }}>
              Total Omzet Periode
            </span>

            <h3 style={{ margin: '5px 0', fontSize: 21 }}>
              {currency(analysis.total_omset_periode)}
            </h3>
          </div>

          {trends.length === 0 ? (
            <p style={{ color: '#888', marginTop: 20 }}>
              Data tren penjualan belum tersedia.
            </p>
          ) : (
            <div
              style={{
                height: 365,
                overflowY: 'auto',
                overflowX: 'hidden',
                marginTop: 18,
                paddingRight: 7,
              }}
            >
              <div style={{ display: 'grid', gap: 19 }}>
                {trends.map((item, index) => {
                  const revenue = Number(item.total_omset) || 0;

                  const percentage =
                    (revenue / maxRevenue) * 100;

                  return (
                    <div key={`${item.tanggal}-${index}`}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: 5,
                          marginBottom: 8,
                        }}
                      >
                        <strong style={{ fontSize: 12 }}>
                          {item.tanggal}
                        </strong>

                        <span style={{ fontSize: 12, color: '#555' }}>
                          {currency(revenue)}
                        </span>
                      </div>

                      <div
                        style={{
                          height: 10,
                          background: '#f1eee9',
                          borderRadius: 20,
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${percentage}%`,
                            height: '100%',
                            background: 'linear-gradient(90deg, #e9a16f, #d97736)',
                            borderRadius: 20,
                            transition: 'width 0.3s ease',
                          }}
                        />
                      </div>

                      <small
                        style={{
                          color: '#999',
                          fontSize: 11,
                          display: 'block',
                          marginTop: 5,
                        }}
                      >
                        {number(item.jumlah_transaksi)} transaksi
                      </small>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <p
            style={{
              fontSize: 11,
              color: '#999',
              margin: '13px 0 0',
            }}
          >
            Scroll untuk melihat seluruh tanggal penjualan.
          </p>
        </article>

        {/* RIGHT: MENU AND PAYMENT */}
        <div
          style={{
            display: 'grid',
            gap: 18,
            minWidth: 0,
          }}
        >
          {/* TOP MENU */}
          <article style={cardStyle}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                marginBottom: 16,
              }}
            >
              <div>
                <h2 style={{ fontSize: 17, margin: '0 0 5px' }}>
                  Kontribusi Menu Terlaris
                </h2>

                <p style={{ color: '#888', fontSize: 12, margin: 0 }}>
                  Performa produk dari transaksi POS.
                </p>
              </div>

              <ShoppingBag
                color="#d97736"
                size={21}
                style={{ flexShrink: 0 }}
              />
            </div>

            {menus.length === 0 ? (
              <p style={{ color: '#888' }}>
                Data menu belum tersedia.
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    minWidth: 350,
                  }}
                >
                  <thead>
                    <tr>
                      {['Produk', 'Cup', 'Omzet'].map((label) => (
                        <th key={label} style={thStyle}>
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {menus.map((item, index) => (
                      <tr key={`${item.nama_produk}-${index}`}>
                        <td style={tdStyle}>
                          <strong>{item.nama_produk || '—'}</strong>
                        </td>

                        <td style={tdStyle}>
                          {number(item.total_cup)}
                        </td>

                        <td style={tdStyle}>
                          {currency(item.total_omset_idr)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </article>

          {/* PAYMENT METHOD */}
          <article style={cardStyle}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                marginBottom: 16,
              }}
            >
              <div>
                <h2 style={{ fontSize: 17, margin: '0 0 5px' }}>
                  Metode Pembayaran
                </h2>

                <p style={{ color: '#888', fontSize: 12, margin: 0 }}>
                  Distribusi transaksi berdasarkan metode pembayaran.
                </p>
              </div>

              <Receipt
                color="#d97736"
                size={21}
                style={{ flexShrink: 0 }}
              />
            </div>

            {payments.length === 0 ? (
              <p style={{ color: '#888' }}>
                Data metode pembayaran belum tersedia.
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    minWidth: 350,
                  }}
                >
                  <thead>
                    <tr>
                      {['Metode', 'Transaksi', 'Persentase'].map((label) => (
                        <th key={label} style={thStyle}>
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {payments.map((item, index) => (
                      <tr key={`${item.metode_bayar}-${index}`}>
                        <td style={tdStyle}>
                          <strong>{item.metode_bayar}</strong>
                        </td>

                        <td style={tdStyle}>
                          {number(item.jumlah_transaksi)}
                        </td>

                        <td style={tdStyle}>
                          {number(item.persentase_trx)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </article>
        </div>
      </section>

      {/* DATA QUALITY */}
      {(analysis.skor_kualitas_data != null ||
        analysis.catatan_audit_pii) && (
        <section style={cardStyle}>
          <div
            style={{
              display: 'flex',
              gap: 10,
              alignItems: 'center',
            }}
          >
            <ShieldCheck color="#27845a" />

            <h2 style={{ fontSize: 17, margin: 0 }}>
              Kualitas dan Audit Data
            </h2>
          </div>

          {analysis.skor_kualitas_data != null && (
            <p>
              Skor kualitas data:{' '}
              <strong>
                {number(analysis.skor_kualitas_data)}
              </strong>
            </p>
          )}

          {analysis.catatan_audit_pii && (
            <p style={{ color: '#777', lineHeight: 1.7 }}>
              {analysis.catatan_audit_pii}
            </p>
          )}
        </section>
      )}

      <p style={{ fontSize: 12, color: '#999' }}>
        Sumber data: {analysis.nama_file_diproses || 'Analisis POS'}.
        Seluruh informasi ditampilkan berdasarkan hasil pemrosesan backend.
      </p>
    </div>
  );
}

export default FinancialAnalyticsPage;
