import React, { useEffect, useRef, useState } from 'react';
import ApexCharts from 'apexcharts';


function getTodayDateTime() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}T00:00`; 
}

function getYesterdayDateTime() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const year = yesterday.getFullYear();
  const month = String(yesterday.getMonth() + 1).padStart(2, '0');
  const day = String(yesterday.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}T00:00`;
}

const ChartMostSearchedKeywords = ({ MY_COLOR, onShowMore }) => {
  const chartRef = useRef(null);
  const chartInstanceRef = useRef(null);

  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const calendarRef = useRef(null);

 
  const [startDate, setStartDate] = useState(() => {
    const savedDate = localStorage.getItem('chartStartDate');
    return savedDate || getTodayDateTime();
  });

  const [endDate, setEndDate] = useState(() => {
    const savedDate = localStorage.getItem('chartEndDate');
    return savedDate || getYesterdayDateTime();
  });

  const [chartData, setChartData] = useState([]);
  const [chartLabels, setChartLabels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

 
  const fetchChartData = async (start, end) => {
    setLoading(true);
    setError(null);
    try {
      const apiUrl = 'http://51.79.81.34:5001/getQAdata';
      const requestBody = {
        projectId: 94,
        start_time: start,
        end_time: end,
      };

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Server returned HTML instead of JSON. API endpoint may not exist.');
      }

      const data = await response.json();
      const searchData = data?.Search;

      if (searchData && typeof searchData === 'object') {
        const keywords = Object.keys(searchData).filter(key => key !== 'totalCount' && key !== 'uniqueUsers');
        const newChartData = keywords.map(key => searchData[key]?.totalCount || 0);
        const newChartLabels = keywords;

        if (newChartData.length > 0) {
          setChartData(newChartData);
          setChartLabels(newChartLabels);
          setError(null);
        } else {
          setChartData([]);
          setChartLabels([]);
          setError('No data available for the selected date range.');
        }
      } else {
        setChartData([]);
        setChartLabels([]);
        setError('Unexpected data format from the server.');
      }
    } catch (err) {
      setError(err.message);
      if (import.meta.env.DEV) {
        console.warn('API endpoint not available (development mode):', err.message);
      } else {
        console.error('API error:', err);
      }
      setChartData([]);
      setChartLabels([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    localStorage.setItem('chartStartDate', startDate);
  }, [startDate]);


  useEffect(() => {
    localStorage.setItem('chartEndDate', endDate);
  }, [endDate]);


  useEffect(() => {
    const formattedStartDate = startDate.split('T')[0];
    const formattedEndDate = endDate.split('T')[0];
    fetchChartData(formattedStartDate, formattedEndDate);
  }, []);

  useEffect(() => {
    if (chartRef.current) {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }

      if (chartData.length === 0 && !loading && !error) {
        return;
      }

      const options = {
        series: chartData,
        chart: {
          type: 'polarArea',
          width: '100%',
          height: '300px',
          animations: { enabled: true, easing: 'easeinout', speed: 800 },
        },
        title: {
          text: chartData.length > 0 ? 'Most Searched Keywords' : '',
          align: 'center',
          margin: 30,
          style: { fontSize: '1rem', fontWeight: 500, fontFamily: 'Roboto, sans-serif', color: 'black' },
        },
        labels: chartLabels,
        stroke: { colors: ['#fff'] },
        fill: { opacity: 0.8 },
        plotOptions: {
          polarArea: {
            size: 100,
            rings: { strokeWidth: 1, strokeColor: '#ccc' },
            spokes: { strokeWidth: 1, strokeColor: '#ccc' },
          },
        },
        legend: {
          show: true,
          position: 'bottom',
          fontSize: '12px',
          labels: { colors: '#333' },
          markers: { width: 12, height: 12, strokeWidth: 0, radius: 12 },
        },
        responsive: [
          {
            breakpoint: 480,
            options: {
              chart: { width: '100%' },
              plotOptions: { polarArea: { size: 80 } },
              legend: { position: 'bottom', fontSize: '10px' },
            },
          },
        ],
        yaxis: { min: 0, max: 100 },
      };

      const chart = new ApexCharts(chartRef.current, options);
      chart.render();
      chartInstanceRef.current = chart;
    }
  }, [chartData, chartLabels, loading, error]);

  useEffect(() => {
    const onWinClick = (e) => {
      if (!calendarRef.current || e.target.closest('[data-keywordbtn]') || calendarRef.current.contains(e.target)) {
        return;
      }
      setIsCalendarOpen(false);
    };
    window.addEventListener('click', onWinClick);
    return () => window.removeEventListener('click', onWinClick);
  }, []);

  const handleShow = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsCalendarOpen(false);
    const formattedStartDate = startDate.split('T')[0];
    const formattedEndDate = endDate.split('T')[0];
    await fetchChartData(formattedStartDate, formattedEndDate);
  };

  const handleClear = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const today = getTodayDateTime();
    const yesterday = getYesterdayDateTime();
    setStartDate(today);
    setEndDate(yesterday);
 
    localStorage.removeItem('chartStartDate');
    localStorage.removeItem('chartEndDate');
    await fetchChartData(today, yesterday);
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-4 w-full sm:w-[48%] lg:w-[30%] min-w-[250px] h-[370px] flex flex-col relative">
      <div className="flex justify-between items-center mb-2">
        <button
          type="button"
          className="text-white px-2 py-2 rounded-lg transition-colors"
          onClick={() => onShowMore('chart5')}
          style={{ backgroundColor: MY_COLOR.orange[800], color: 'white' }}
        >
          Show More
        </button>
      </div>
      {!loading && chartData.length === 0 && (
        <div className="mb-2">
          <h2 className="text-lg font-semibold text-gray-800 whitespace-normal">
            Most Searched Keywords
          </h2>
        </div>
      )}
      <div className="popupcalendar absolute top-3 right-3 z-10">
        <div
          className="more-button bg-gray-100 rounded-full w-9 h-9 flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors"
          data-keywordbtn
          onClick={() => setIsCalendarOpen((v) => !v)}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="1"></circle>
            <circle cx="12" cy="5" r="1"></circle>
            <circle cx="12" cy="19" r="1"></circle>
          </svg>
        </div>
        <div
          className={`absolute right-0 top-12 bg-white border border-gray-200 rounded-xl shadow-xl p-4 w-72 transition-all duration-200 ${isCalendarOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}
          id="calendar5-local"
          ref={calendarRef}
        >
          <p className="text-sm font-semibold text-gray-800 mb-2">Enter Start Date</p>
          <input
            type="datetime-local"
            className="date-input border font-medium border-gray-300 rounded px-2 py-1 mb-2 w-full text-sm"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <p className="text-sm font-semibold text-gray-800 mb-2">Enter End Date</p>
          <input
            type="datetime-local"
            className="date-input border font-medium border-gray-300 rounded px-2 py-1 mb-2 w-full text-sm"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
          <div className="flex justify-between gap-2">
            <button
              type="button"
              className="w-1/2 text-white px-3 py-2 rounded-lg text-sm transition-colors"
              onClick={handleShow}
              style={{ backgroundColor: MY_COLOR.orange[800] }}
              disabled={loading}
            >
              {loading ? 'Loading...' : 'Show'}
            </button>
            <button
              type="button"
              className="w-1/2 rounded-lg px-2 py-1 font-medium text-sm text-white"
              style={{ backgroundColor: MY_COLOR.orange[800] }}
              onClick={handleClear}
              disabled={loading}
            >
              Clear
            </button>
          </div>
          {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
        </div>
      </div>
      <div className="flex items-center justify-center w-full h-[300px]">
        {loading && <div className="text-gray-500 text-sm">Loading...</div>}
        {!loading && error && <div className="text-red-500 text-sm">{error}</div>}
        {!loading && !error && chartData.length === 0 && (
          <div className="text-gray-500 text-sm">No data available</div>
        )}
        {!loading && !error && chartData.length > 0 && (
          <div className="graphtwochart flex-1" ref={chartRef}></div>
        )}
      </div>
    </div>
  );
};

export default ChartMostSearchedKeywords;
