import React, { useEffect, useRef, useState } from 'react';
import ApexCharts from 'apexcharts';

function getTodayDateTime() {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now.toISOString().slice(0, 16);
}
function getTomorrowDateTime() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(23, 59, 0, 0);
  return tomorrow.toISOString().slice(0, 16);
}

const ChartMostSearchedKeywords = ({ MY_COLOR, onShowMore }) => {
  const chartRef = useRef(null);
  const chartInstanceRef = useRef(null);

  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const calendarRef = useRef(null);

  const [startDate, setStartDate] = useState(getTodayDateTime());
  const [endDate, setEndDate] = useState(getTomorrowDateTime());

  const [chartData, setChartData] = useState([0, 0, 0, 0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasInitialized, setHasInitialized] = useState(false);

  async function fetchChartData(start, end) {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/searched-keywords?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Server returned HTML instead of JSON. API endpoint may not exist.');
      }

      const data = await response.json();

      if (Array.isArray(data?.values) && data.values.length === 4) {
        setChartData(data.values);
        setError(null);
      } else {
        setChartData([0, 0, 0, 0]);
        setError('No data available for selected date range');
      }
    } catch (err) {
      setError(err.message);
      if (import.meta.env.DEV) {
        console.warn('API endpoint not available (development mode):', err.message);
      } else {
        console.error('API error:', err);
      }
      setChartData([0, 0, 0, 0]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!hasInitialized) {
      setHasInitialized(true);
      fetchChartData(startDate, endDate);
    }
  }, [hasInitialized]);

  useEffect(() => {
    if (chartRef.current) {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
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
          text: 'Most Searched Keywords',
          align: 'center',
          margin: 20,
          style: { fontSize: '0.8rem', fontWeight: 400, fontFamily: 'Roboto, sans-serif', color: 'black' },
        },
        labels: chartData.every(val => val === 0) ? ['No Data', 'No Data', 'No Data', 'No Data'] : ['Keyword A', 'Keyword B', 'Keyword C', 'Keyword D'],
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
  }, [chartData]);

  useEffect(() => {
    const onWinClick = (e) => {
      if (!calendarRef.current) return;
      if (!e.target.closest(`#${calendarRef.current.id}`) && !e.target.closest('[data-keywordbtn]')) {
        setIsCalendarOpen(false);
      }
    };
    window.addEventListener('click', onWinClick);
    return () => window.removeEventListener('click', onWinClick);
  }, []);

  const handleShow = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsCalendarOpen(false);
    await fetchChartData(startDate, endDate);
  };

  const handleClear = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const today = getTodayDateTime();
    const tomorrow = getTomorrowDateTime();
    setStartDate(today);
    setEndDate(tomorrow);
    await fetchChartData(today, tomorrow);
  };

  const noData = chartData.every(v => v === 0);

  return (
    <div className="bg-white rounded-xl shadow-md p-4 w-full sm:w-[48%] lg:w-[30%] min-w-[250px] h-[350px] flex flex-col relative">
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

      <div className="mb-2">
        <h2 className="text-lg font-semibold text-gray-800 whitespace-normal">
          Most Searched Keywords
        </h2>
      </div>

      <div className="popupcalendar absolute top-3 right-3 z-10">
        <div
          className="more-button bg-gray-100 rounded-full w-9 h-9 flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors"
          data-keywordbtn
          onClick={() => {
            setStartDate(getTodayDateTime());
            setEndDate(getTomorrowDateTime());
            setIsCalendarOpen((v) => !v);
          }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="1"></circle>
            <circle cx="12" cy="5" r="1"></circle>
            <circle cx="12" cy="19" r="1"></circle>
          </svg>
        </div>

        <div
          className={`absolute right-0 top-12 bg-white border border-gray-200 rounded-xl shadow-xl p-4 w-72 transition-all duration-200 ${
            isCalendarOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
          }`}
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
            >
              {loading ? 'Loading...' : 'Show'}
            </button>
            <button
              type="button"
              className="w-1/2 rounded-lg px-2 py-1 font-medium text-sm text-white"
              style={{ backgroundColor: MY_COLOR.orange[800] }}
              onClick={handleClear}
            >
              Clear
            </button>
          </div>

          {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
        </div>
      </div>

      {noData && (
        <div className="flex items-center justify-center w-full h-[300px] text-gray-500 text-sm">
          There is no data
        </div>
      )}
      <div className={`graphtwochart flex items-center justify-center w-full h-[300px] ${noData ? 'hidden' : ''}`} ref={chartRef}></div>
    </div>
  );
};

export default ChartMostSearchedKeywords;
