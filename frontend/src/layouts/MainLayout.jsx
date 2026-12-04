
import Sidebar from '../components/Sidebar';

function MainLayout({ activePage, onNavigate, children }) {
  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
      />

      <main className="main-content">
        {children}
      </main>
    </div>
  );
}

export default MainLayout;
