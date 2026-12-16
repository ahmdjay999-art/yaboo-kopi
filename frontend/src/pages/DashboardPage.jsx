
import {
  TrendingUp,
  CircleDollarSign,
  Receipt,
  ShoppingBag,
  ArrowUpRight,
  FileSpreadsheet,
  Sparkles,
  Lightbulb,
  CalendarDays,
  Wallet,
  Database,
  ChartNoAxesCombined,
  Award,
  Clock3,
  Activity,
} from 'lucide-react';

const currencyFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 2,
});

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function getValue(object, keys, fallback = 0) {
  for (const key of keys) {
    if (object?.[key] !== undefined && object?.[key] !== null) {
      return object[key];
    }
  }

  return fallback;
}

function formatRupiah(value) {
  return currencyFormatter.format(toNumber(value));
}

function formatNumber(value) {
  return numberFormatter.format(toNumber(value));
}

function formatCompact(value) {
  const number = toNumber(value);

  if (number >= 1000000) {
    return `Rp ${(number / 1000000).toFixed(1)} jt`;
  }

  if (number >= 1000) {
    return `Rp ${(number / 1000).toFixed(0)} rb`;
  }

  return formatRupiah(number);
}

function parseLocalDate(value) {
  if (!value) return null;

  const parts = String(value).split('-');

  if (parts.length === 3) {
    const [year, month, day] = parts.map(Number);

    if (year && month && day) {
      return new Date(year, month - 1, day);
    }
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(value, options = {}) {
  const date = parseLocalDate(value);

  if (!date) return value || '-';

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(date);
}

function formatWeekLabel(startDate, endDate) {
  const start = parseLocalDate(startDate);
  const end = parseLocalDate(endDate);

  if (!start || !end) {
    return `${startDate || '-'} – ${endDate || '-'}`;
  }

  const sameMonth =
    start.getMonth() === end.getMonth() &&
    start.getFullYear() === end.getFullYear();

  if (sameMonth) {
    return `${start.getDate()}–${end.getDate()} ${new Intl.DateTimeFormat(
      'id-ID',
      { month: 'short' },
    ).format(end)}`;
  }

  return `${new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
  }).format(start)} – ${new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
  }).format(end)}`;
}

function groupWeeklyData(trends) {
  const weeks = [];

  for (let index = 0; index < trends.length; index += 7) {
    const group = trends.slice(index, index + 7);

    const totalRevenue = group.reduce(
      (sum, item) => sum + toNumber(item.total_omset),
      0,
    );

    const totalTransactions = group.reduce(
      (sum, item) => sum + toNumber(item.jumlah_transaksi),
      0,
    );

    weeks.push({
      id: index,
      startDate: group[0]?.tanggal,
      endDate: group[group.length - 1]?.tanggal,
      totalRevenue,
      totalTransactions,
      averageTransactions:
        group.length > 0
          ? totalTransactions / group.length
          : 0,
      days: group.length,
      label: formatWeekLabel(
        group[0]?.tanggal,
        group[group.length - 1]?.tanggal,
      ),
    });
  }

  return weeks;
}

function DashboardPage({
  analysis,
  uploadedFileName,
  onNavigate,
}) {
  if (!analysis) {
    return (
      <div className="yb-dashboard">
        <header className="yb-page-header">
          <div>
            <span className="yb-eyebrow">
              BUSINESS INTELLIGENCE
            </span>

            <h1>Dashboard</h1>

            <p>
              Pusat informasi dan performa bisnis Yaboo Kopi.
            </p>
          </div>
        </header>

        <section className="yb-welcome">
          <div className="yb-welcome-content">
            <span className="yb-welcome-label">
              YABOO KOPI ANALYTICS
            </span>

            <h2>
              Selamat datang di pusat analisis bisnis!
            </h2>

            <p>
              Unggah data transaksi POS untuk mendapatkan
              gambaran penjualan, performa produk, dan
              rekomendasi bisnis Yaboo Kopi.
            </p>

            <button
              type="button"
              className="yb-primary-button"
              onClick={() => onNavigate?.('upload')}
            >
              <FileSpreadsheet size={18} />
              Upload Data POS
              <ArrowUpRight size={16} />
            </button>
          </div>
        </section>

        <section className="yb-empty-state">
          <div className="yb-empty-icon">
            <Database size={28} />
          </div>

          <h3>Belum ada data analisis</h3>

          <p>
            Hasil analisis akan muncul setelah data transaksi
            POS berhasil diproses.
          </p>

          <button
            type="button"
            className="yb-text-button"
            onClick={() => onNavigate?.('upload')}
          >
            Mulai analisis
            <ArrowUpRight size={15} />
          </button>
        </section>
      </div>
    );
  }

  const trends = Array.isArray(analysis.tren_penjualan)
    ? analysis.tren_penjualan
    : [];

  const topMenus = Array.isArray(analysis.top_menu)
    ? analysis.top_menu
    : [];

  const payments = Array.isArray(analysis.metode_pembayaran)
    ? analysis.metode_pembayaran
    : [];

  const advice = analysis.rekomendasi_ai || {};

  const totalRevenue = toNumber(
    analysis.total_omset_periode,
  );

  const grossProfit = analysis.total_laba_bersih;

  const totalTransactions = trends.reduce(
    (total, item) =>
      total + toNumber(item.jumlah_transaksi),
    0,
  );

  const dailyAverage = toNumber(
    analysis.rata_rata_harian,
  );

  const averageTransaction =
    totalTransactions > 0
      ? totalRevenue / totalTransactions
      : null;

  // WEEKLY SALES
  const weeklyTrends = groupWeeklyData(trends);

  const maxWeeklyRevenue = Math.max(
    ...weeklyTrends.map((item) => item.totalRevenue),
    0,
  );

  // DAILY EXTREMES
  const bestDay = trends.length
    ? trends.reduce((best, current) =>
        toNumber(current.total_omset) >
        toNumber(best.total_omset)
          ? current
          : best,
      )
    : null;

  const worstDay = trends.length
    ? trends.reduce((worst, current) =>
        toNumber(current.total_omset) <
        toNumber(worst.total_omset)
          ? current
          : worst,
      )
    : null;

  // MENU ANALYTICS
  const normalizedMenus = topMenus.map((menu, index) => ({
    id: index,
    name: String(
      getValue(menu, [
        'nama_produk',
        'nama_menu',
        'menu',
        'produk',
        'nama',
      ], 'Menu tidak diketahui'),
    ),
    revenue: toNumber(
      getValue(menu, [
        'total_omset_idr',
        'total_omset',
        'total_revenue',
        'omzet',
        'revenue',
      ]),
    ),
    cups: toNumber(
      getValue(menu, [
        'total_cup',
        'jumlah_cup',
        'jumlah_terjual',
        'total_terjual',
        'quantity',
      ]),
    ),
    contribution: toNumber(
      getValue(menu, [
        'kontribusi_cup_pct',
        'persentase_kontribusi',
        'kontribusi',
        'persentase',
      ]),
    ),
  }));

  const sortedMenus = [...normalizedMenus].sort(
    (a, b) => b.revenue - a.revenue,
  );

  const bestRevenueMenu = sortedMenus[0];

  const bestVolumeMenu = [...normalizedMenus].sort(
    (a, b) => b.cups - a.cups,
  )[0];

  const maxMenuRevenue = Math.max(
    ...sortedMenus.map((item) => item.revenue),
    0,
  );

  // PAYMENT ANALYTICS
  const normalizedPayments = payments.map(
    (payment, index) => ({
      id: index,
      name: String(
        getValue(payment, [
          'metode_bayar',
          'metode_pembayaran',
          'metode',
          'payment_method',
          'nama',
        ], 'Tidak diketahui'),
      ),
      revenue: toNumber(
        getValue(payment, [
          'total_nominal_idr',
          'total_nominal',
          'total_omset',
          'nominal',
          'revenue',
        ]),
      ),
      transactions: toNumber(
        getValue(payment, [
          'jumlah_transaksi',
          'total_transaksi',
          'jumlah',
          'transactions',
        ]),
      ),
      percentage: toNumber(
        getValue(payment, [
          'persentase_trx',
          'persentase_transaksi',
          'persentase',
          'percentage',
        ]),
      ),
    }),
  );

  const sortedPayments = [...normalizedPayments].sort(
    (a, b) => b.percentage - a.percentage,
  );

  const dominantPayment = sortedPayments[0];

  const totalPaymentValue = sortedPayments.reduce(
    (total, payment) => total + payment.revenue,
    0,
  );

  const totalPaymentPercentage = sortedPayments.reduce(
    (total, payment) => total + payment.percentage,
    0,
  );

  const paymentColors = [
    '#8c72c9',
    '#e96b2c',
    '#5b9c7a',
    '#d7ad61',
    '#6095bc',
    '#c77d92',
  ];

  let paymentOffset = 0;

  const paymentGradient = sortedPayments.map(
    (payment, index) => {
      const percentage =
        totalPaymentPercentage > 0
          ? (payment.percentage / totalPaymentPercentage) * 100
          : 0;

      const start = paymentOffset;
      paymentOffset += percentage;

      return `${paymentColors[index % paymentColors.length]} ${start}% ${paymentOffset}%`;
    },
  ).join(', ');

  // KPI
  const stats = [
    {
      label: 'Total Omzet',
      value: formatRupiah(totalRevenue),
      description: 'Total penjualan periode analisis',
      icon: TrendingUp,
      color: 'orange',
      tag: 'Penjualan',
    },
    {
      label: 'Estimasi Laba Kotor',
      value:
        grossProfit == null
          ? 'Tidak tersedia'
          : formatRupiah(grossProfit),
      description: 'Omzet - HPP Bahan Baku',
      icon: CircleDollarSign,
      color: 'green',
      tag: 'Profitabilitas',
    },
    {
      label: 'Rata-rata Omzet Harian',
      value: formatRupiah(dailyAverage),
      description: 'Rata-rata omzet per hari',
      icon: ChartNoAxesCombined,
      color: 'blue',
      tag: 'Rata-rata',
    },
    {
      label: 'Total Transaksi',
      value: formatNumber(totalTransactions),
      description: 'Jumlah transaksi dari data POS',
      icon: Receipt,
      color: 'purple',
      tag: 'Aktivitas',
    },
  ];

  const averageDailyTransactions =
    trends.length > 0
      ? totalTransactions / trends.length
      : null;

  const qualityScore = analysis.skor_kualitas_data;

  const auditNote =
    'Perlindungan Privasi: 4 data sensitif (nama pelanggan, no. HP, alamat, kasir) otomatis disamarkan sebelum analisis.';

  return (
    <div className="yb-dashboard">

      {/* HEADER */}
      <header className="yb-page-header">
        <div>
          <span className="yb-eyebrow">
            BUSINESS INTELLIGENCE
          </span>

          <h1>Dashboard</h1>

          <p>
            Pantau performa dan pahami kondisi bisnis Yaboo Kopi.
          </p>
        </div>

        <div className="yb-period-indicator">
          <CalendarDays size={16} />
          <span>Periode Analisis</span>
        </div>
      </header>

      {/* WELCOME BANNER */}
      <section className="yb-welcome yb-welcome-compact">
        <div className="yb-welcome-content">
          <span className="yb-welcome-label">
            ANALYSIS OVERVIEW
          </span>

          <h2>
            Performa bisnis dalam satu tampilan.
          </h2>

          <p>
            Data transaksi berhasil diproses. Berikut gambaran
            penjualan, produk, dan aktivitas bisnis Yaboo Kopi.
          </p>

          <div className="yb-analysis-status">
            <span className="yb-status-dot" />
            Analisis berhasil diproses
          </div>
        </div>
      </section>

      {/* KPI */}
      <section className="yb-section">
        <div className="yb-section-heading">
          <div>
            <h2>Ringkasan Bisnis</h2>
            <p>Indikator utama performa penjualan.</p>
          </div>

          <span className="yb-section-tag">
            KEY PERFORMANCE
          </span>
        </div>

        <div className="yb-kpi-grid">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <article
                className="yb-kpi-card"
                key={stat.label}
              >
                <div className="yb-kpi-top">
                  <div className={`yb-kpi-icon ${stat.color}`}>
                    <Icon size={21} />
                  </div>

                  <span className="yb-kpi-indicator">
                    {stat.tag}
                  </span>
                </div>

                <span className="yb-kpi-label">
                  {stat.label}
                </span>

                <h3>{stat.value}</h3>

                <p>{stat.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* SALES PERFORMANCE - BAR CHART ONLY */}
      <section className="yb-section">
        <div className="yb-section-heading">
          <div>
            <h2>Sales Performance</h2>

            <p>
              Perkembangan omzet penjualan Yaboo Kopi setiap minggu.
            </p>
          </div>

          <span className="yb-section-tag">
            {trends.length} Hari
          </span>
        </div>

        <article className="yb-panel yb-sales-panel">
          <div className="yb-panel-heading">
            <div>
              <h3>Tren Penjualan Mingguan</h3>

              <p>
                Total omzet yang dihasilkan pada setiap periode mingguan.
              </p>
            </div>

            <div className="yb-chart-summary">
              <span>Total Omzet</span>
              <strong>{formatRupiah(totalRevenue)}</strong>
            </div>
          </div>

          {weeklyTrends.length === 0 ? (
            <div className="yb-chart-empty">
              <ChartNoAxesCombined size={30} />
              <p>Data tren penjualan belum tersedia.</p>
            </div>
          ) : (
            <>
              <div className="yb-chart-legend">
                <span>
                  <i className="yb-legend-dot orange-dot" />
                  Omzet mingguan
                </span>
              </div>

              <div className="yb-sales-chart">
                <div className="yb-chart-y-labels">
                  <span>{formatCompact(maxWeeklyRevenue)}</span>
                  <span>{formatCompact(maxWeeklyRevenue * 0.5)}</span>
                  <span>Rp 0</span>
                </div>

                <div className="yb-chart-content">
                  <div className="yb-chart-grid-lines">
                    <span />
                    <span />
                    <span />
                  </div>

                  <div className="yb-bar-list">
                    {weeklyTrends.map((week) => {
                      const height =
                        maxWeeklyRevenue > 0
                          ? (week.totalRevenue / maxWeeklyRevenue) * 100
                          : 0;

                      return (
                        <div
                          className="yb-bar-column"
                          key={week.id}
                          title={`${week.label}\nOmzet: ${formatRupiah(week.totalRevenue)}\nTotal transaksi: ${formatNumber(week.totalTransactions)}\nRata-rata transaksi harian: ${formatNumber(week.averageTransactions)}`}
                        >
                          <div className="yb-bar-track">
                            <div
                              className="yb-revenue-bar"
                              style={{
                                height: `${height}%`,
                              }}
                            />
                          </div>

                          <span className="yb-bar-date">
                            {week.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="yb-chart-footnote">
                <span>
                  <i className="yb-legend-dot orange-dot" />
                  Setiap batang menunjukkan total omzet selama satu minggu.
                </span>

                <span>
                  Arahkan kursor ke batang untuk melihat detail transaksi.
                </span>
              </div>
            </>
          )}
        </article>
      </section>

      {/* PRODUCT AND PAYMENT */}
      <section className="yb-section">
        <div className="yb-section-heading">
          <div>
            <h2>Product & Payment Analytics</h2>

            <p>
              Produk penyumbang penjualan dan distribusi pembayaran.
            </p>
          </div>
        </div>

        <div className="yb-two-column">

          {/* TOP MENU */}
          <article className="yb-panel">
            <div className="yb-panel-heading">
              <div>
                <h3>Menu Terlaris</h3>

                <p>
                  Performa produk berdasarkan omzet.
                </p>
              </div>

              <div className="yb-panel-icon orange">
                <Award size={19} />
              </div>
            </div>

            {sortedMenus.length === 0 ? (
              <div className="yb-chart-empty">
                <ShoppingBag size={28} />
                <p>Data menu belum tersedia.</p>
              </div>
            ) : (
              <>
                <div className="yb-menu-list">
                  {sortedMenus.slice(0, 5).map((menu, index) => {
                    const percentage =
                      maxMenuRevenue > 0
                        ? (menu.revenue / maxMenuRevenue) * 100
                        : 0;

                    return (
                      <div
                        className="yb-menu-item"
                        key={menu.id}
                      >
                        <div className="yb-menu-info">
                          <div className="yb-menu-name">
                            <span className="yb-menu-rank">
                              {index + 1}
                            </span>

                            <strong>{menu.name}</strong>
                          </div>

                          <strong className="yb-menu-revenue">
                            {formatRupiah(menu.revenue)}
                          </strong>
                        </div>

                        <div className="yb-progress-track">
                          <div
                            className="yb-progress-fill orange-fill"
                            style={{
                              width: `${percentage}%`,
                            }}
                          />
                        </div>

                        <div className="yb-menu-meta">
                          <span>
                            {formatNumber(menu.cups)} cup terjual
                          </span>

                          <span>
                            {formatNumber(menu.contribution)}% kontribusi
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {bestRevenueMenu && (
                  <div className="yb-menu-highlight">
                    <div className="yb-highlight-icon">
                      <Award size={18} />
                    </div>

                    <div>
                      <span>Menu dengan omzet tertinggi</span>
                      <strong>{bestRevenueMenu.name}</strong>
                    </div>
                  </div>
                )}

                {bestVolumeMenu && (
                  <div className="yb-secondary-insight">
                    <ShoppingBag size={15} />
                    Volume penjualan tertinggi:
                    <strong>{bestVolumeMenu.name}</strong>
                  </div>
                )}
              </>
            )}
          </article>

          {/* PAYMENT */}
          <article className="yb-panel">
            <div className="yb-panel-heading">
              <div>
                <h3>Metode Pembayaran</h3>

                <p>
                  Distribusi transaksi berdasarkan metode.
                </p>
              </div>

              <div className="yb-panel-icon purple">
                <Wallet size={19} />
              </div>
            </div>

            {sortedPayments.length === 0 ? (
              <div className="yb-chart-empty">
                <Wallet size={28} />
                <p>Data pembayaran belum tersedia.</p>
              </div>
            ) : (
              <>
                <div className="yb-payment-total">
                  <span>Total nominal pembayaran</span>

                  <strong>
                    {formatRupiah(totalPaymentValue)}
                  </strong>
                </div>

                <div className="yb-payment-visual">
                  <div
                    className="yb-payment-donut"
                    style={{
                      background:
                        totalPaymentPercentage > 0
                          ? `conic-gradient(${paymentGradient})`
                          : '#eee8e1',
                    }}
                  >
                    <div className="yb-payment-donut-center">
                      <Wallet size={19} />
                      <span>Payment</span>
                    </div>
                  </div>

                  <div className="yb-payment-visual-legend">
                    {sortedPayments.map((payment, index) => (
                      <div
                        className="yb-payment-legend-item"
                        key={payment.id}
                      >
                        <span
                          style={{
                            background:
                              paymentColors[index % paymentColors.length],
                          }}
                        />

                        <div>
                          <strong>{payment.name}</strong>
                          <small>
                            {formatNumber(payment.percentage)}%
                          </small>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="yb-payment-list">
                  {sortedPayments.map((payment, index) => {
                    const percentage =
                      totalPaymentPercentage > 0
                        ? (payment.percentage /
                            totalPaymentPercentage) * 100
                        : 0;

                    return (
                      <div
                        className="yb-payment-item"
                        key={payment.id}
                      >
                        <div className="yb-payment-info">
                          <div>
                            <span
                              className="yb-payment-dot"
                              style={{
                                background:
                                  paymentColors[index % paymentColors.length],
                              }}
                            />

                            <strong>{payment.name}</strong>
                          </div>

                          <strong>
                            {formatNumber(percentage)}%
                          </strong>
                        </div>

                        <div className="yb-progress-track">
                          <div
                            className="yb-progress-fill"
                            style={{
                              width: `${percentage}%`,
                              background:
                                paymentColors[index % paymentColors.length],
                            }}
                          />
                        </div>

                        <div className="yb-payment-meta">
                          <span>
                            {formatNumber(payment.transactions)} transaksi
                          </span>

                          <span>
                            {formatRupiah(payment.revenue)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {dominantPayment && (
                  <div className="yb-payment-highlight">
                    <Wallet size={17} />

                    <span>
                      Metode transaksi dominan:
                      <strong>{dominantPayment.name}</strong>
                    </span>
                  </div>
                )}
              </>
            )}
          </article>
        </div>
      </section>

      {/* BUSINESS PERFORMANCE INSIGHTS */}
      <section className="yb-section">
        <div className="yb-section-heading">
          <div>
            <h2>Business Performance Insights</h2>

            <p>
              Sorotan performa dan indikator operasional
              berdasarkan data transaksi.
            </p>
          </div>

          <span className="yb-section-tag">
            PERFORMANCE REVIEW
          </span>
        </div>

        <article className="yb-performance-panel">
          <div className="yb-performance-feature">
            <div className="yb-performance-feature-top">
              <div className="yb-performance-feature-icon">
                <Award size={21} />
              </div>

              <span>BEST SALES DAY</span>
            </div>

            <div className="yb-performance-feature-content">
              <p>Hari dengan omzet tertinggi</p>

              <h3>
                {bestDay
                  ? formatDate(bestDay.tanggal)
                  : 'Belum tersedia'}
              </h3>

              <strong>
                {bestDay
                  ? formatRupiah(bestDay.total_omset)
                  : '-'}
              </strong>
            </div>

            <div className="yb-performance-feature-footer">
              <TrendingUp size={15} />
              Pencapaian omzet tertinggi dalam periode analisis.
            </div>
          </div>

          <div className="yb-performance-details">
            <div className="yb-performance-details-heading">
              <div>
                <h3>Indikator Operasional</h3>
                <p>
                  Ringkasan aktivitas dan nilai transaksi.
                </p>
              </div>

              <Activity size={19} />
            </div>

            <div className="yb-performance-row">
              <div className="yb-performance-row-icon blue">
                <ShoppingBag size={17} />
              </div>

              <div className="yb-performance-row-info">
                <span>Rata-rata nilai transaksi</span>
                <small>
                  Total omzet dibagi total transaksi.
                </small>
              </div>

              <strong>
                {averageTransaction === null
                  ? 'Tidak tersedia'
                  : formatRupiah(averageTransaction)}
              </strong>
            </div>

            <div className="yb-performance-row">
              <div className="yb-performance-row-icon green">
                <Receipt size={17} />
              </div>

              <div className="yb-performance-row-info">
                <span>Rata-rata transaksi harian</span>
                <small>
                  Jumlah transaksi dibagi jumlah hari data.
                </small>
              </div>

              <strong>
                {averageDailyTransactions === null
                  ? 'Tidak tersedia'
                  : `${formatNumber(averageDailyTransactions)} transaksi`}
              </strong>
            </div>

            <div className="yb-performance-row">
              <div className="yb-performance-row-icon purple">
                <Clock3 size={17} />
              </div>

              <div className="yb-performance-row-info">
                <span>Hari dengan omzet terendah</span>
                <small>
                  {worstDay
                    ? formatDate(worstDay.tanggal)
                    : 'Belum ada data'}
                </small>
              </div>

              <strong>
                {worstDay
                  ? formatRupiah(worstDay.total_omset)
                  : 'Tidak tersedia'}
              </strong>
            </div>
          </div>
        </article>
      </section>

      {/* AI BUSINESS INTELLIGENCE */}
      <section className="yb-section">
        <div className="yb-section-heading">
          <div>
            <h2>AI Business Intelligence</h2>

            <p>
              Ringkasan dan catatan strategis dari AI Advisor.
            </p>
          </div>

          <span className="yb-ai-tag">
            <Sparkles size={13} />
            AI INSIGHT
          </span>
        </div>

        <article className="yb-ai-panel">
          <div className="yb-ai-heading">
            <div className="yb-ai-icon">
              <Sparkles size={23} />
            </div>

            <div>
              <h3>Business Insight</h3>

              <p>
                Sumber analisis: {advice.mode_sumber || 'AI Advisor'}
              </p>
            </div>
          </div>

          <div className="yb-ai-content">
            <div className="yb-ai-block">
              <span>
                <ChartNoAxesCombined size={16} />
                RINGKASAN KONDISI
              </span>

              <p>
                {advice.ringkasan_kondisi ||
                  'Ringkasan kondisi bisnis belum tersedia.'}
              </p>
            </div>

            {advice.catatan_strategis && (
              <div className="yb-ai-block yb-ai-recommendation">
                <span>
                  <Lightbulb size={16} />
                  CATATAN STRATEGIS
                </span>

                <p>{advice.catatan_strategis}</p>
              </div>
            )}
          </div>
        </article>
      </section>

      {/* DATA QUALITY */}
      {(qualityScore != null || auditNote) && (
        <section className="yb-section">
          <div className="yb-section-heading">
            <div>
              <h2>Kualitas & Perlindungan Data</h2>

              <p>
                Informasi validasi dan perlindungan privasi data transaksi.
              </p>
            </div>
          </div>

          <article className="yb-quality-panel">
            {qualityScore != null && (
              <div className="yb-quality-score">
                <div className="yb-quality-icon">
                  <Database size={22} />
                </div>

                <div>
                  <span>Skor kualitas data</span>

                  <strong>
                    {formatNumber(qualityScore)}
                  </strong>
                </div>
              </div>
            )}

            {auditNote && (
              <div className="yb-quality-note">
                <Lightbulb size={17} />
                <p>{auditNote}</p>
              </div>
            )}
          </article>
        </section>
      )}

      {/* SOURCE FILE */}
      <footer className="yb-source-footer">
        <div className="yb-source-icon">
          <FileSpreadsheet size={18} />
        </div>

        <div className="yb-source-information">
          <span>SUMBER DATA ANALISIS</span>

          <strong>
            {uploadedFileName ||
              analysis.nama_file_diproses ||
              'Data POS Yaboo Kopi'}
          </strong>

          <p>
            Informasi berdasarkan data transaksi yang berhasil diproses.
          </p>
        </div>

        <span className="yb-source-status">
          <span />
          Terproses
        </span>
      </footer>
    </div>
  );
}

export default DashboardPage;
