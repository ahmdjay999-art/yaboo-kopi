
import {
  LayoutDashboard,
  Upload,
  ChartNoAxesCombined,
  Package,
  Bot,
  Coffee,
} from 'lucide-react';

const menus = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'upload', label: 'Upload Transaksi', icon: Upload },
  { id: 'analytics', label: 'Analitik Keuangan', icon: ChartNoAxesCombined },
  { id: 'forecast', label: 'Prediksi Stok', icon: Package },
  { id: 'advisor', label: 'AI Advisor', icon: Bot },
];

function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Coffee size={23} />
        </div>
        <div>
          <h2>Yaboo Kopi</h2>
          <span>Analytics</span>
        </div>
      </div>

      <div className="sidebar-section">
        <span className="sidebar-label">MENU UTAMA</span>

        <nav className="sidebar-menu">
          {menus.map((menu) => {
            const Icon = menu.icon;

            return (
              <button
                key={menu.id}
                className={`menu-item ${
                  activePage === menu.id ? 'active' : ''
                }`}
                onClick={() => onNavigate(menu.id)}
              >
                <Icon size={19} />
                <span>{menu.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-footer">
        <span>Yaboo Kopi Analytics</span>
        <small>Project A26-CS216</small>
      </div>
    </aside>
  );
}

export default Sidebar;
