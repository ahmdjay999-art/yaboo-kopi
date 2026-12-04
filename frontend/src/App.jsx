
import { useState } from 'react';

import MainLayout from './layouts/MainLayout';
import DashboardPage from './pages/DashboardPage';
import UploadPage from './pages/UploadPage';

import './App.css';

function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [fileData, setFileData] = useState(null);

  function renderPage() {
    switch (activePage) {
      case 'upload':
        return <UploadPage onFileUploaded={setFileData} />;

      case 'dashboard':
        return <DashboardPage fileData={fileData} />;

      default:
        return (
          <div className="content-card">
            <h2>Halaman sedang disiapkan</h2>
            <p>Fitur ini akan dikembangkan pada tahap berikutnya.</p>
          </div>
        );
    }
  }

  return (
    <MainLayout
      activePage={activePage}
      onNavigate={setActivePage}
    >
      {renderPage()}
    </MainLayout>
  );
}

export default App;
