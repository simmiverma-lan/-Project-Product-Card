import React, { useState, useEffect, useRef } from 'react';
import ApexCharts from 'apexcharts';
import anychart from 'anychart';

import ChartMostTimeSpentURLs from './components/ChartMostTimeSpentURLs';
import ChartMostSearchedKeywords from './components/ChartMostSearchedKeywords';
import ChartMostVisitedProducts from './components/ChartMostVisitedProducts';
import ChartMostVisitedURLs from './components/ChartMostVisitedURLs';
import ChartMostVisitedCategories from './components/ChartMostVisitedCategories';
import ChartMostUsersUTM from './components/ChartMostUsersUTM';

const QuickDashboard = () => {
  const [modalContent, setModalContent] = useState('');
  const [showModal, setShowModal] = useState(false);
  const ProjectId = 94;

  const MY_COLOR = {
    orange: {
      950: '#3f1a2b',
      900: '#7d344e',
      800: '#ae456a',
      700: '#b75779',
      600: '#ce6c8e',
      500: '#d38da5',
      400: '#df9fb5',
      300: '#e5b1c4',
      200: '#eac4d0',
      100: '#efd1dc',
      50: '#f3d8e1',
    },
  };

  const openPopup = async (chartId) => {
    setShowModal(true);
    setModalContent('<tr><td class="p-4 text-center">Loading details...</td></tr>');
    const baseUrl = import.meta.env.VITE_API_URL || '';
    let tableContent = '';

    if (chartId === 'chart1') {
      tableContent = `
        <tr class="border-b"><th class="p-2 text-left">Data</th><th class="p-2 text-left">Value</th></tr>
        <tr class="border-b"><td class="p-2">LinkedIn</td><td class="p-2">90</td></tr>
        <tr class="border-b"><td class="p-2">Facebook</td><td class="p-2">61</td></tr>
        <tr class="border-b"><td class="p-2">Instagram</td><td class="p-2">67</td></tr>
        <tr class="border-b"><td class="p-2">Twitter</td><td class="p-2">76</td></tr>
      `;
    } else if (chartId === 'chart3' || chartId === 'chart3b') {
      const endpoint = chartId === 'chart3' ? 'getTopVisitedUrls' : 'getTopVisitedUrlsPerUser';
      try {
        const response = await fetch(`${baseUrl}/${endpoint}?projectId=${ProjectId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        });
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        const topUrls = data.topUrls || [];
        const totalVisits = data.totalVisits || 0;
        const totalUsers = data.totalUsers || 0;

        topUrls.sort((a, b) => b.count - a.count);

        const rows = topUrls.map(urlData => `
            <tr class="border-b">
              <td class="p-2">${urlData.url}</td>
              <td class="p-2">${urlData.count}</td>
              <td class="p-2">${(urlData.userVisits || '').split(', ').map(visit => {
          const [userId, visitCount] = visit.split(': ');
          return `<strong>${userId}</strong>: ${visitCount} visits`;
        }).join('<br/>')}
              </td>
            </tr>`
        ).join('');

        tableContent = `
          <tr class="bg-gray-100 border-b border-gray-300">
            <th class="p-3 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">URL</th>
            <th class="p-3 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">Visits Count</th>
            <th class="p-3 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">User Visits</th>
          </tr>
          ${rows || '<tr><td class="p-4 text-center" colspan="3">No data available.</td></tr>'}
          <tr class="border-t">
            <td class="p-2 " colspan="2"><strong>Total Visits:</strong> ${totalVisits}</td>
            <td class="p-2"><strong>Total Users:</strong> ${totalUsers}</td>
          </tr>
        `;
      } catch (error) {
        console.error('Error fetching data for chart3:', error);

        tableContent = `
          <tr class="bg-gray-100 border-b border-gray-300">
            <th class="p-3 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">URL</th>
            <th class="p-3 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">Visits Count</th>
            <th class="p-3 text-left text-sm font-semibold text-gray-700 uppercase tracking-wider">User Visits</th>
          </tr>
          <tr>
            <td class="p-4 text-center text-red-500" colspan="3">Failed to load data. Please try again.</td>
          </tr>
        `;
      }
    } else if (chartId === 'chart6') {
      try {
        const response = await fetch(`${baseUrl}/api/time-spent-urls`);
        if (!response.ok) throw new Error("Failed to fetch");

        const data = await response.json();

        const rows = (Array.isArray(data) ? data : []).slice(0, 10).map(item => `
            <tr class="border-b">
              <td class="p-2">${item.url || item.date || item.month || '—'}</td>
              <td class="p-2">${item.timeSpent ?? item.value ?? '—'}</td>
            </tr>
          `).join('');

        tableContent = `
           <tr class="border-b"><th class="p-2 text-left">URL/Period</th><th class="p-2 text-left">Time Spent (ms)</th></tr>
           ${rows || '<tr><td class="p-4 text-center" colspan="2">No data available.</td></tr>'}
         `;
      } catch (error) {
        console.error('Error fetching time spent data, using fallback:', error);
        const fallbackRows = [
          { x: 'January', value: 10000 }, { x: 'February', value: 12000 },
          { x: 'March', value: 18000 }, { x: 'April', value: 11000 },
          { x: 'May', value: 9000 },
        ].map(r => `
           <tr class="border-b">
             <td class="p-2">${r.x} (fallback)</td>
             <td class="p-2">${r.value}</td>
           </tr>
         `).join('');
        tableContent = `
           <tr class="border-b"><th class="p-2 text-left">Period</th><th class="p-2 text-left">Time Spent (ms)</th></tr>
           <tr><td class="p-2 text-center text-red-500" colspan="2">Could not load live data. Showing sample data.</td></tr>
           ${fallbackRows}
         `;
      }
    } else {
      try {
        const response = await fetch(`${baseUrl}/getQAdata`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            projectId: ProjectId,
            start_time: '2025-08-11',
            end_time: '2025-09-11',
          }),
        });
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();

        if (chartId === 'chart2') {
          const products = data.Product || {};
          const rows = Object.keys(products).filter(k => k !== 'totalCount').sort((a, b) => products[b].totalCount - products[a].totalCount).map(product => `
              <tr class="border-b">
                <td class="p-2">${product}</td>
                <td class="p-2">${products[product].totalCount}</td>
                </tr>`).join('');
          tableContent = `<tr class="bg-gray-100 border-b"><th class="p-3 text-left">Product</th><th class="p-3 text-left">Visits</th></tr>${rows || '<tr><td colspan="2" class="p-4 text-center">No data</td></tr>'}`;
        } else if (chartId === 'chart4') {
          const categories = data.Category || {};
          const rows = Object.keys(categories).filter(k => k !== 'totalCount').sort((a, b) => categories[b].totalCount - categories[a].totalCount).map(cat => `
              <tr class="border-b">
                <td class="p-2">${cat}</td>
                <td class="p-2">${categories[cat].totalCount}</td>
              </tr>`).join('');
          tableContent = `<tr class="bg-gray-100 border-b"><th class="p-3 text-left">Category</th><th class="p-3 text-left">Visits</th></tr>${rows || '<tr><td colspan="2" class="p-4 text-center">No data</td></tr>'}`;
        } else if (chartId === 'chart5') {
          const search = data.Search || {};
          const rows = Object.keys(search).filter(k => k !== 'totalCount').sort((a, b) => search[b].totalCount - search[a].totalCount).map(term => `
                <tr class="border-b">
                  <td class="p-2">${term}</td>
                  <td class="p-2">${search[term].totalCount}</td>
                </tr>`).join('');
          tableContent = `<tr class="bg-gray-100 border-b"><th class="p-3 text-left">Keyword</th><th class="p-3 text-left">Count</th></tr>${rows || '<tr><td colspan="2" class="p-4 text-center">No data</td></tr>'}`;
        } else {
          tableContent = '<tr><td class="p-4 text-center">No details available.</td></tr>';
        }
      } catch (error) {
        console.error('Error fetching getQAdata:', error);
        let headers = '<th>Item</th><th>Count</th>';
        if (chartId === 'chart2') headers = '<th>Product</th><th>Visits</th>';
        if (chartId === 'chart4') headers = '<th>Category</th><th>Visits</th>';
        if (chartId === 'chart5') headers = '<th>Keyword</th><th>Count</th>';

        tableContent = `
          <tr class="bg-gray-100 border-b">
               <th class="p-3 text-left">${headers.split('</th>')[0].replace('<th>', '')}</th>
               <th class="p-3 text-left">${headers.split('</th>')[1].replace('<th>', '')}</th>
           </tr>
           <tr><td class="p-4 text-center text-red-500" colspan="2">Failed to load data. Please try again.</td></tr>
         `;
      }
    }

    setModalContent(tableContent);
  };

  useEffect(() => {
    const handleModalClick = (event) => {
      if (event.target.id === 'popupModal') {
        setShowModal(false);
      }
    };
    window.addEventListener('click', handleModalClick);
    return () => {
      window.removeEventListener('click', handleModalClick);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className=" mx-auto">
        <div className="QuickDashboard flex flex-wrap gap-6 justify-between">
          <div className="w-full bg-white rounded-xl shadow-md p-6 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Welcome, User!</h1>
              <p className="text-gray-600">Quick Overview Of Your Dashboard</p>
            </div>
            <a
              href="/dashboard"
              className=" text-white px-4 py-2 rounded-lg  transition-colors"
              style={{ backgroundColor: MY_COLOR.orange[800], color: 'white', ':hover': { backgroundColor: MY_COLOR.orange[900] } }}
            >
              Switch to Full Dashboard
            </a>
          </div>

          <ChartMostTimeSpentURLs MY_COLOR={MY_COLOR} onShowMore={openPopup} />
          <ChartMostSearchedKeywords MY_COLOR={MY_COLOR} onShowMore={openPopup} />
          <ChartMostVisitedProducts MY_COLOR={MY_COLOR} onShowMore={openPopup} />
          <ChartMostVisitedURLs MY_COLOR={MY_COLOR} onShowMore={openPopup} />
          <ChartMostVisitedCategories MY_COLOR={MY_COLOR} onShowMore={openPopup} />
          <ChartMostUsersUTM MY_COLOR={MY_COLOR} onShowMore={openPopup} />

          <div
            className={`popupModal fixed inset-0 flex items-center justify-center z-50 ${showModal ? 'block' : 'hidden'}`}
            id="popupModal"
            style={{ backgroundColor: 'rgba(218, 203, 208, 0.6)' }}
          >
            <div className="popupContent bg-white rounded-2xl p-6 max-w-3xl w-full max-h-[80vh] overflow-auto shadow-xl">
              <table
                className="w-full border-collapse"
                dangerouslySetInnerHTML={{ __html: modalContent }}
              />
            </div>
          </div>
        </div>
      </div>
      <style>{`
        .loader-spinner {
          border: 4px solid #f3f3f3;
          border-top: 4px solid #333;
          border-radius: 50%;
          width: 30px;
          height: 30px;
          animation: spin 0.8s linear infinite;
          margin: 20px auto;
        }

        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
};

export default QuickDashboard;
