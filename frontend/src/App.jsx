
import { useState } from 'react';

import MainLayout from './layouts/MainLayout';

import DashboardPage from './pages/DashboardPage';
import UploadPage from './pages/UploadPage';
import FinancialAnalyticsPage from './pages/FinancialAnalyticsPage';
import StockPredictionPage from './pages/StockPredictionPage';
import AIAdvisorPage from './pages/AIAdvisorPage';

import './App.css';

function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [analysisData, setAnalysisData] = useState(null);
  const [uploadedFileName, setUploadedFileName] = useState('');

  function handleAnalysisReady(result, fileName) {
    setAnalysisData(result);
    setUploadedFileName(fileName);
    setActivePage('dashboard');
  }

  function renderPage() {
    switch (activePage) {
      case 'upload':
        return (
          <UploadPage
            onAnalysisReady={handleAnalysisReady}
            analysisData={analysisData}
            uploadedFileName={uploadedFileName}
          />
        );

      case 'analytics':
        return (
          <FinancialAnalyticsPage
            analysis={analysisData}
          />
        );

      case 'forecast':
        return (
          <StockPredictionPage
            analysis={analysisData}
          />
        );

      case 'advisor':
        return (
          <AIAdvisorPage
            analysis={analysisData}
          />
        );

      case 'dashboard':
      default:
        return (
          <DashboardPage
            analysis={analysisData}
            uploadedFileName={uploadedFileName}
            onNavigate={setActivePage}
          />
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
