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
  const [showCalendars, setShowCalendars] = useState({});
  const [chart3Type, setChart3Type] = useState('chart3');
  const [modalContent, setModalContent] = useState('');
  const [showModal, setShowModal] = useState(false);
  const calendarRefs = useRef({});
  const chartRefs = useRef({});
  const ProjectId = 94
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
    }
  }
  const toggleCalendar = (id) => {
    setShowCalendars((prev) => {
      if (prev[id]) return {};
      return { [id]: true };
    });
  }

  const handleOutsideClick = (event) => {
    if (
      !event.target.closest('.popupcalendar') &&
      !event.target.closest('.more-button')
    ) {
      const isAnyCalendarOpen = Object.values(showCalendars).some((isOpen) => isOpen);
      if (isAnyCalendarOpen) {
        setShowCalendars({});
      }
    }
  };


  const toggleChart3Type = () => {
    setChart3Type(chart3Type === 'chart3' ? 'chart3b' : 'chart3');
  };

  const formatDate = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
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
    } 
    else if (chartId === 'chart3' || chartId === 'chart3b') {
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
    } 
    else if (chartId === 'chart6') {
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
    } 
    else {
      try {
        const response = await fetch(`${baseUrl}/getQAdata`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            projectId: ProjectId,
            start_time: formatDate(new Date(new Date().setDate(new Date().getDate() - 30))),
            end_time: formatDate(new Date()),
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
        if(chartId === 'chart2') headers = '<th>Product</th><th>Visits</th>';
        if(chartId === 'chart4') headers = '<th>Category</th><th>Visits</th>';
        if(chartId === 'chart5') headers = '<th>Keyword</th><th>Count</th>';
        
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
  const updateChart = async (chartId, startDate, endDate) => {
    const chartElement = chartRefs.current[chartId]?.element;
    if (!chartElement) {
      console.error(`Chart element with ID "${chartId}" not found.`);
      return;
    }
    const cardEl = chartElement.closest('[data-chart]') || chartElement.parentElement;
    let overlay = document.createElement('div');
    overlay.className = 'chart-loading-overlay absolute inset-0 flex items-center justify-center bg-white/60';
    overlay.innerHTML = '<div class="loader-spinner border-4 border-gray-200 border-t-gray-800 rounded-full w-8 h-8 animate-spin"></div>';
    if (cardEl && !cardEl.querySelector('.chart-loading-overlay')) {
      cardEl.style.position = 'relative';
      cardEl.appendChild(overlay);
    }

    setTimeout(async () => {

      let noDataMessage = '';
      if (chartId === 'chart3' || chartId === 'chart3b') {
        noDataMessage = chartId === 'chart3' ? 'No most visited URLs available' : 'No most visited URLs by unique users available';
        const endpoint = chartId === 'chart3' ? 'getTopVisitedUrls' : 'getTopVisitedUrlsPerUser';
        try {
          const response = await fetch(`${import.meta.env.VITE_API_URL}/${endpoint}?projectId=${ProjectId}&start_time=${startDate}&end_time=${endDate}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
          });
          if (!response.ok) throw new Error('Network response was not ok');
          const data = await response.json();
          const chartData = (data.topUrls || []).map((item) => ({
            x: item.url,
            value: Number(item.count),
          }));
          if (!chartData.length) {
            chartElement.innerHTML = `<div class='text-center text-base text-gray-600'>${noDataMessage}</div>`;
            return;
          }
          const existing = chartRefs.current[chartId];
          if (existing?.chart && typeof existing.chart.destroy === 'function') {
            try { existing.chart.destroy(); } catch {}
          }
          const chart = anychart.pie3d(chartData);
          chart.innerRadius(chartId === 'chart3b' ? '30%' : '0%');
          chart.title({
            text: chartId === 'chart3' ? 'Most Visited URLs' : 'Most Visited URLs of Unique Users',
            fontSize: '0.8rem',
            fontWeight: '400',
            width: '200px',
            fontFamily: 'Roboto, sans-serif',
            fontColor: 'black',
            hAlign: 'center',
            vAlign: 'top',
          });
          chart.container(chartElement.id);
          chart.draw();
          chartRefs.current[chartId] = { chart, element: chartElement };
        } catch (error) {
          console.error(`Error fetching ${chartId} data:`, error);
        }
      } else if (chartId === 'chart2' || chartId === 'chart4' || chartId === 'chart5') {
        try {
          const response = await fetch(`${import.meta.env.VITE_API_URL}/getQAdata`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              projectId: ProjectId,
              start_time: startDate,
              end_time: endDate,
            }),
          });
          if (!response.ok) throw new Error('Network response was not ok');
          const data = await response.json();

          if (chartId === 'chart2') {
            noDataMessage = [94, 105].includes(parseInt(ProjectId)) ? 'No most visited blogs available' : 'No most visited products available';
            const products = data.Product || {};
            const chartData = Object.keys(products)
              .filter((key) => key !== 'totalCount')
              .map((product) => ({
                x: product,
                value: products[product].totalCount,
              }));
            if (!chartData.length) {
              chartElement.innerHTML = `<div class='text-center text-base text-gray-600'>${noDataMessage}</div>`;
              return;
            }
            const existing = chartRefs.current[chartId];
            if (existing?.chart && typeof existing.chart.destroy === 'function') {
              try { existing.chart.destroy(); } catch {}
            }
            const chart = anychart.pie3d(chartData);
            chart.innerRadius('30%');
            const name = [94, 105].includes(parseInt(ProjectId)) ? 'Most Visited Blogs' : 'Most Visited Products';
            chart.title({
              text: name,
              fontSize: '0.8rem',
              fontWeight: '400',
              width: '200px',
              fontFamily: 'Roboto, sans-serif',
              fontColor: 'black',
              hAlign: 'center',
              vAlign: 'top',
            });
            chart.container(chartElement.id);
            chart.draw();
            chartRefs.current[chartId] = { chart, element: chartElement };
          } else if (chartId === 'chart4') {
            noDataMessage = [94, 105].includes(parseInt(ProjectId)) ? 'No most visited blog categories available' : 'No most visited categories available';
            const categories = data.Category || {};
            const chartData = Object.keys(categories)
              .filter((key) => key !== 'totalCount')
              .map((category) => ({
                x: category,
                value: categories[category].totalCount,
              }));
            if (!chartData.length) {
              chartElement.innerHTML = `<div class='text-center text-base text-gray-600'>${noDataMessage}</div>`;
              return;
            }
            const existing = chartRefs.current[chartId];
            if (existing?.chart && typeof existing.chart.destroy === 'function') {
              try { existing.chart.destroy(); } catch {}
            }
            const chart = anychart.pie3d(chartData);
            chart.innerRadius('30%');
            chart.palette(['#4C78A8', '#8C564B', '#54A24B', '#E45756', '#72B7B2', '#FF9DA7', '#9D755D', '#BAB0AC']);
            const name = [94, 105].includes(parseInt(ProjectId)) ? 'Most Visited Blog Categories' : 'Most Visited Categories';
            chart.title({
              text: name,
              fontSize: '0.8rem',
              fontWeight: '400',
              width: '200px',
              fontFamily: 'Roboto, sans-serif',
              fontColor: 'black',
              hAlign: 'center',
              vAlign: 'top',
            });
            chart.container(chartElement.id);
            chart.draw();
            chartRefs.current[chartId] = { chart, element: chartElement };
          } else if (chartId === 'chart5') {
            noDataMessage = 'No most searched keywords available';
            const search = data.Search || {};
            const labels = Object.keys(search).filter((key) => key !== 'totalCount');
            const seriesData = labels.map((label) => search[label].totalCount);
            if (!seriesData.length) {
              chartElement.innerHTML = `<div class='text-center text-base text-gray-600'>${noDataMessage}</div>`;
              return;
            }
            const options = {
              series: seriesData,
              chart: {
                type: 'polarArea',
                width: '100%',
                height: '300px',
                animations: { enabled: true, easing: 'easeinout', speed: 800 },
              },
              title: {
                text: 'Most Searched Keywords',
                align: 'center',
                margin: 20,
                style: { fontSize: '0.8rem', fontWeight: 400, fontFamily: 'Roboto, sans-serif', color: 'black' },
              },
              labels,
              stroke: { colors: ['#fff'] },
              fill: { opacity: 0.8 },
              plotOptions: { polarArea: { size: 100, rings: { strokeWidth: 1, strokeColor: '#ccc' }, spokes: { strokeWidth: 1, strokeColor: '#ccc' } } },
              legend: { show: true, position: 'bottom', fontSize: '12px', labels: { colors: '#333' }, markers: { width: 12, height: 12, strokeWidth: 0, radius: 12 } },
              responsive: [{ breakpoint: 480, options: { chart: { width: '100%' }, plotOptions: { polarArea: { size: 80 } }, legend: { position: 'bottom', fontSize: '10px' } } }],
              yaxis: { min: Math.min(...seriesData) * 0.8, max: Math.max(...seriesData) * 1.2 },
            };
            const existing = chartRefs.current[chartId];
            if (existing?.chart && typeof existing.chart.destroy === 'function') {
              try { existing.chart.destroy(); } catch {}
            }
            const chart = new ApexCharts(chartElement, options);
            chart.render();
            chartRefs.current[chartId] = { chart, element: chartElement };
          }
        } catch (error) {
          console.error(`Error fetching ${chartId} data:`, error);
        }
      }
      if (cardEl) {
        const ol = cardEl.querySelector('.chart-loading-overlay');
        if (ol) ol.remove();
      }
    }, 1000);
  };

  const handleDateChange = async (calendarId) => {
    const chartId = calendarId.replace('calendar', 'chart') === 'chart3' ? chart3Type : calendarId.replace('calendar', 'chart');
    const inputs = calendarRefs.current[calendarId]?.querySelectorAll('input.date-input');
    if (!inputs) return;

    let startDate = inputs[0].value;
    let endDate = inputs[1].value;

    if (!startDate) {
      const today = new Date();
      const pastDate = new Date(today.setDate(today.getDate() - 20));
      startDate = pastDate.toISOString().split('T')[0];
      inputs[0].value = startDate;
    }

    if (!endDate) {
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      endDate = today.toISOString().split('T')[0];
      inputs[1].value = endDate;
    }

    startDate = formatDate(startDate);
    endDate = formatDate(endDate);

    if (startDate && endDate) {
      await updateChart(chartId, startDate, endDate);
      setShowCalendars((prev) => ({ ...prev, [calendarId]: false }));
    }
  };

  useEffect(() => {
    const initChart1 = () => {
      const chartElement = document.querySelector('#chart1');
      if (!chartElement || chartRefs.current['chart1']?.chart) return;
      const options1 = {
        series: [76, 67, 61, 90],
        chart: { height: 300, type: 'radialBar' },
        title: {
          text: 'Most Users from UTM Source',
          align: 'center',
          margin: 20,
          style: { fontSize: '0.8rem', fontWeight: 400, fontFamily: 'Roboto, sans-serif', color: 'black' },
        },
        plotOptions: {
          radialBar: {
            offsetY: 0,
            startAngle: 0,
            endAngle: 270,
            hollow: { margin: 5, size: '30%', background: 'transparent', image: undefined },
            dataLabels: { name: { show: false }, value: { show: false } },
            barLabels: {
              enabled: true,
              useSeriesColors: true,
              offsetX: -8,
              fontSize: '16px',
              formatter: (seriesName, opts) => `${seriesName}: ${opts.w.globals.series[opts.seriesIndex]}`,
            },
          },
        },
        colors: ['#1ab7ea', '#0084ff', '#39539E', '#0077B5'],
        labels: ['Twitter', 'Instagram', 'Facebook', 'LinkedIn'],
        responsive: [{ breakpoint: 480, options: { legend: { show: false } } }],
      };
      chartElement.innerHTML = '';
      const chart1 = new ApexCharts(chartElement, options1);
      chart1.render();
      chartRefs.current['chart1'] = { chart: chart1, element: chartElement };
    };

    const initChart6 = () => {
      anychart.onDocumentReady(() => {
        const chartElement = document.querySelector('#chart6');
        if (!chartElement || chartRefs.current['chart6']?.chart) return;
        const data = [
          { x: 'January', value: 10000 },
          { x: 'February', value: 12000 },
          { x: 'March', value: 18000 },
          { x: 'April', value: 11000 },
          { x: 'May', value: 9000 },
        ];
        if (!data.length) {
          chartElement.innerHTML = "<div class='text-center text-base text-gray-600'>No time spent data available</div>";
          return;
        }
        const chart = anychart.column3d();
        chart.column(data);
        chart.title({
          text: 'Most Time Spent on URLs',
          fontSize: '0.8rem',
          fontWeight: '400',
          width: '200px',
          fontFamily: 'Roboto, sans-serif',
          fontColor: 'black',
          hAlign: 'center',
          vAlign: 'top',
        });
        chartElement.innerHTML = '';
        chart.container('chart6');
        chart.draw();
        chartRefs.current['chart6'] = { chart, element: chartElement };
      });
    };

    const initChart3 = async () => {
      const chartElement = document.querySelector('#chart3');
      if (!chartElement) return;
      ['chart3', 'chart3b'].forEach((key) => {
        if (chartRefs.current[key]?.chart) {
          chartRefs.current[key].chart.dispose();
          chartRefs.current[key] = null;
        }
      });

      const endpoint = chart3Type === 'chart3' ? 'getTopVisitedUrls' : 'getTopVisitedUrlsPerUser';
      const title = chart3Type === 'chart3' ? 'Most Visited URLs' : 'Most Visited URLs of Unique Users';
      const noDataMessage = chart3Type === 'chart3' ? 'No most visited URLs available' : 'No most visited URLs by unique users available';
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/${endpoint}?projectId=${ProjectId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        });
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        const chartData = (data.topUrls || []).map((item) => ({
          x: item.url,
          value: Number(item.count),
        }));
        if (!chartData.length) {
          chartElement.innerHTML = `<div class='text-center text-base text-gray-600'>${noDataMessage}</div>`;
          return;
        }
        const chart = anychart.pie3d(chartData);
        chart.innerRadius(chart3Type === 'chart3b' ? '30%' : '0%');
        chart.title({
          text: title,
          fontSize: '0.8rem',
          fontWeight: '400',
          width: '200px',
          fontFamily: 'Roboto, sans-serif',
          fontColor: 'black',
          hAlign: 'center',
          vAlign: 'top',
        });
        chartElement.innerHTML = '';
        chart.container('chart3');
        chart.draw();
        chartRefs.current[chart3Type] = { chart, element: chartElement };
      } catch (error) {
        console.error(`Error fetching ${chart3Type} data:`, error);
        chartElement.innerHTML = `<div class='text-center text-base text-gray-600'>${noDataMessage}</div>`;
      }
    };

    const initChart245 = async (chartId) => {
      const chartElement = document.querySelector(`#${chartId}`);
      if (!chartElement || chartRefs.current[chartId]?.chart) return;
      let noDataMessage = '';
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/getQAdata`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            projectId: ProjectId,
            start_time: formatDate(new Date(new Date().setDate(new Date().getDate() - 30))),
            end_time: formatDate(new Date()),
          }),
        });
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();

        if (chartId === 'chart2') {
          noDataMessage = [94, 105].includes(parseInt(ProjectId)) ? 'No most visited blogs available' : 'No most visited products available';
          const products = data.Product || {};
          const chartData = Object.keys(products)
            .filter((key) => key !== 'totalCount')
            .map((product) => ({
              x: product,
              value: products[product].totalCount,
            }));
          if (!chartData.length) {
            chartElement.innerHTML = `<div class='text-center text-base text-gray-600'>${noDataMessage}</div>`;
            return;
          }
          const chart = anychart.pie3d(chartData);
          chart.innerRadius('30%');
          const name = [94, 105].includes(parseInt(ProjectId)) ? 'Most Visited Blogs' : 'Most Visited Products';
          chart.title({
            text: name,
            fontSize: '0.8rem',
            fontWeight: '400',
            width: '200px',
            fontFamily: 'Roboto, sans-serif',
            fontColor: 'black',
            hAlign: 'center',
            vAlign: 'top',
          });
          chartElement.innerHTML = '';
          chart.container(chartId);
          chart.draw();
          chartRefs.current[chartId] = { chart, element: chartElement };
        } else if (chartId === 'chart4') {
          noDataMessage = [94, 105].includes(parseInt(ProjectId)) ? 'No most visited blog categories available' : 'No most visited categories available';
          const categories = data.Category || {};
          const chartData = Object.keys(categories)
            .filter((key) => key !== 'totalCount')
            .map((category) => ({
              x: category,
              value: categories[category].totalCount,
            }));
          if (!chartData.length) {
            chartElement.innerHTML = `<div class='text-center text-base text-gray-600'>${noDataMessage}</div>`;
            return;
          }
          const chart = anychart.pie3d(chartData);
          chart.innerRadius('30%');
          chart.palette(['#4C78A8', '#8C564B', '#54A24B', '#E45756', '#72B7B2', '#FF9DA7', '#9D755D', '#BAB0AC']);
          const name = [94, 105].includes(parseInt(ProjectId)) ? 'Most Visited Blog Categories' : 'Most Visited Categories';
          chart.title({
            text: name,
            fontSize: '0.8rem',
            fontWeight: '400',
            width: '200px',
            fontFamily: 'Roboto, sans-serif',
            fontColor: 'black',
            hAlign: 'center',
            vAlign: 'top',
          });
          chartElement.innerHTML = '';
          chart.container(chartId);
          chart.draw();
          chartRefs.current[chartId] = { chart, element: chartElement };
        } else if (chartId === 'chart5') {
          noDataMessage = 'No most searched keywords available';
          const search = data.Search || {};
          const labels = Object.keys(search).filter((key) => key !== 'totalCount');
          const seriesData = labels.map((label) => search[label].totalCount);
          if (!seriesData.length) {
            chartElement.innerHTML = `<div class='text-center text-base text-gray-600'>${noDataMessage}</div>`;
            return;
          }
          const options = {
            series: seriesData,
            chart: {
              type: 'polarArea',
              width: '100%',
              height: '300px',
              animations: { enabled: true, easing: 'easeinout', speed: 800 },
            },
            title: {
              text: 'Most Searched Keywords',
              align: 'center',
              margin: 20,
              style: { fontSize: '0.8rem', fontWeight: 400, fontFamily: 'Roboto, sans-serif', color: 'black' },
            },
            labels,
            stroke: { colors: ['#fff'] },
            fill: { opacity: 0.8 },
            plotOptions: { polarArea: { size: 100, rings: { strokeWidth: 1, strokeColor: '#ccc' }, spokes: { strokeWidth: 1, strokeColor: '#ccc' } } },
            legend: { show: true, position: 'bottom', fontSize: '12px', labels: { colors: '#333' }, markers: { width: 12, height: 12, strokeWidth: 0, radius: 12 } },
            responsive: [{ breakpoint: 480, options: { chart: { width: '100%' }, plotOptions: { polarArea: { size: 80 } }, legend: { position: 'bottom', fontSize: '10px' } } }],
            yaxis: { min: Math.min(...seriesData) * 0.8, max: Math.max(...seriesData) * 1.2 },
          };
          chartElement.innerHTML = '';
          const chart = new ApexCharts(chartElement, options);
          chart.render();
          chartRefs.current[chartId] = { chart, element: chartElement };
        }
      } catch (error) {
        console.error(`Error fetching ${chartId} data:`, error);
        chartElement.innerHTML = `<div class='text-center text-base text-gray-600'>${noDataMessage}</div>`;
      }
    };

    initChart1();
    initChart6();
    initChart3();
    initChart245('chart2');
    initChart245('chart4');
    initChart245('chart5');

    return () => {
      Object.values(chartRefs.current).forEach(({ chart }) => {
        if (chart && typeof chart.destroy === 'function') {
          chart.destroy();
        }
      });
      chartRefs.current = {}; 
    };
  }, [chart3Type]);

  useEffect(() => {
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, [showCalendars]);

  useEffect(() => {
    const handleModalClick = (event) => {
      if (event.target.id === 'popupModal') {
        setShowModal(false);
      }
    };
    window.addEventListener('click', handleModalClick);
    window.addEventListener('click', handleOutsideClick);
    return () => {
      window.removeEventListener('click', handleModalClick);
      window.removeEventListener('click', handleOutsideClick);
    };
  }, []);

  const ChartComponent = ({ chartId, calendarId, showToggle = false }) => {
    const chartTitles = {
      chart1: 'Most Users from UTM Source',
      chart2: 'Most Visited Products',
      chart3: 'Most Visited URLs',
      chart4: 'Most Visited Categories',
      chart5: 'Most Searched Keywords',
      chart6: 'Most Time Spent on URLs',
    };

    return (

      <div
        className={`bg-white rounded-xl shadow-md p-4 w-full sm:w-[48%] lg:w-[30%] min-w-[250px] h-[350px] flex flex-col relative ${chartId === 'chart6' ? 'hidden' : ''
          }`}
        data-chart={chartId}
      >

        <div className="flex justify-between items-center mb-2">
          <button
            type="button"
            className=" text-white px-2 py-2 rounded-lg  transition-colors "
            onClick={(e) => {
              e.stopPropagation();
              openPopup(chartId);
            }}
            style={{ backgroundColor: MY_COLOR.orange[800], color: 'white', ':hover': { backgroundColor: MY_COLOR.orange[900] } }}
          >
            Show More
          </button>
          {showToggle && (
            <button
              type="button"
              className=" text-white px-2 py-2 mr-8 rounded-lg  transition-colors w-30"
              onClick={(e) => {
                e.stopPropagation();
                toggleCalendar();
              }}
              style={{ backgroundColor: MY_COLOR.orange[800], color: 'white', ':hover': { backgroundColor: MY_COLOR.orange[900] } }}

            >
              {chart3Type === 'chart3' ? 'Unique Users' : 'All Users'}
            </button>
          )}
        </div>

        <div className="mb-2">
          <h2 className="text-lg font-semibold text-gray-800 whitespace-normal">
            {chartTitles[chartId] || 'Chart'}
          </h2>
        </div>

        <div className="popupcalendar absolute top-3 right-3 z-10">
          <div
            className="more-button bg-gray-100 rounded-full w-9 h-9 flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors"
            data-calendar={calendarId}
            onClick={(e) => {
              e.stopPropagation();
              toggleCalendar(calendarId);
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-more-vertical"
            >
              <circle cx="12" cy="12" r="1"></circle>
              <circle cx="12" cy="5" r="1"></circle>
              <circle cx="12" cy="19" r="1"></circle>
            </svg>
          </div>
          <div
            className={`calendar-error absolute right-0 top-12 bg-white border border-gray-200 rounded-xl shadow-xl p-4 w-72 transition-all duration-200 ${showCalendars[calendarId] ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
              }`}
            id={calendarId}
            ref={(el) => (calendarRefs.current[calendarId] = el)}
             onClick={(e) => e.stopPropagation()}
          >
            <p className="text-sm font-semibold text-gray-800 mb-2">Enter Start Date</p>
            <input
              type="datetime-local"
              className="date-input border font-medium  border-gray-300 rounded px-2 py-1 mb-2 w-full text-sm"
              placeholder="Start Date"
            />
            <p className="text-sm font-semibold  text-gray-800 mb-2">Enter End Date</p>
            <input
              type="datetime-local"
              className="date-input border font-medium border-gray-300 rounded px-2 py-1 mb-2 w-full text-sm"
              placeholder="End Date"
            />
            <div className=' flex justify-between gap-2'>
              <button
                type="button"
                className=" w-1/2 text-white px-3 py-2 rounded-lg text-sm  transition-colors "
                onClick={(e) => {
                  e.stopPropagation();
                  handleDateChange(calendarId);
                }}
                style={{ backgroundColor: MY_COLOR.orange[800], ':hover': { backgroundColor: MY_COLOR.orange[900] } }}
              >
                Show
              </button>
              <button
                type="button"
                className="w-1/2 bg-orange-800 rounded-lg px-2 py-1 font-medium text-sm text-white"
                style={{ backgroundColor: MY_COLOR.orange[800] }}
              onClick={(e) => {
  e.stopPropagation();
  const calendarEl = calendarRefs.current[calendarId];
  if (calendarEl) {
    const inputs = calendarEl.querySelectorAll('input[type="datetime-local"]');
    inputs.forEach(input => input.value = '');
  }
}}
              >
                Clear
              </button>

            </div>
          </div>
        </div>
        <div
          className="graphtwochart flex items-center justify-center w-full h-[300px]"
          id={chartId}
          ref={(el) => (chartRefs.current[chartId] = { ...chartRefs.current[chartId], element: el })}
        ></div>
      </div>
    );
  };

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
              className=" text-white px-4 py-2 rounded-lg  transition-colors"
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
            className={`popupModal fixed inset-0 flex items-center justify-center z-50 ${showModal ? 'block' : 'hidden'
              }`}
            id="popupModal"
            style={{
              backgroundColor: 'rgba(218, 203, 208, 0.6)'
            }}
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

          .anychart-credits {
          display: none !important;
        }
          
      `}</style>
    </div>
  );
};


export default QuickDashboard;