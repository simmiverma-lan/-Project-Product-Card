import React, { useEffect, useRef, useState } from 'react';
import anychart from 'anychart';


function getYesterdayDateTime() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const year = yesterday.getFullYear();
  const month = String(yesterday.getMonth() + 1).padStart(2, '0');
  const day = String(yesterday.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}T00:00`;
}

function getTodayDateTime() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}T00:00`;
}

const ChartMostVisitedCategories = ({ MY_COLOR, onShowMore }) => {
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
  })

  const [chartData, setChartData] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem('chartStartDate', startDate);
  }, [startDate]);

  useEffect(() => {
    localStorage.setItem('chartEndDate', endDate);
  }, [endDate]);

  function getDataForDateRange(start, end) {
    setLoading(true);
    setError(null);
    const apiUrl = 'http://51.79.81.34:5001/getQAdata';

    const requestBody = {
      projectId: 94,
      start_time: start.split('T')[0],
      end_time: end.split('T')[0],
    };

    return fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    })
      .then(response => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          throw new Error('Server returned HTML instead of JSON. API endpoint may not exist.');
        }
        return response.json();
      })
      .then(data => {
        const categoriesData = data?.Search || {};
        const filteredKeys = Object.keys(categoriesData).filter(key => key !== 'totalCount' && key !== 'uniqueUsers');

        if (filteredKeys.length === 0) {
          return [];
        }

        return filteredKeys.map(key => ({
          x: key,
          value: categoriesData[key]?.totalCount || 0,
        }));
      })
      .catch(fetchError => {
        if (import.meta.env.DEV) {
          console.warn('API endpoint not available (development mode):', fetchError.message);
        } else {
          console.error('Error fetching visited categories data:', fetchError);
        }
        setError('Error fetching data. Please try again.');
        return [];
      })
      .finally(() => {
        setLoading(false);
      });
  }

  useEffect(() => {
    getDataForDateRange(startDate, endDate).then(data => {
      setChartData(data);
    });
  }, []);

  useEffect(() => {
    if (chartRef.current) {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.dispose();
        chartInstanceRef.current = null;
      }
      const noData = !chartData || chartData.length === 0 || chartData.every(d => (d.value ?? 0) === 0);
      if (noData) return;
      const chart = anychart.pie3d(chartData);
      chart.innerRadius('30%');
      chart.title({
        text: 'Most Visited Categories',
        fontSize: '1rem',
        fontWeight: '500',
        width: '200px',
        fontFamily: 'Roboto, sans-serif',
        fontColor: 'black',
        hAlign: 'center',
        vAlign: 'top',
      });
      chart.container(chartRef.current);
      chart.draw();
      chartInstanceRef.current = chart;
    }
  }, [chartData]);

  useEffect(() => {
    const onWinClick = (e) => {
      if (!calendarRef.current) return;
      if (!e.target.closest(`#${calendarRef.current.id}`) && !e.target.closest('[data-categorybtn]')) {
        setIsCalendarOpen(false);
      }
    };
    window.addEventListener('click', onWinClick);
    return () => window.removeEventListener('click', onWinClick);
  }, []);

  const handleShow = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsCalendarOpen(false);
    getDataForDateRange(startDate, endDate).then(data => {
      setChartData(data);
    });
  };

  const handleClear = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const today = getTodayDateTime();
    const yesterday = getYesterdayDateTime();

    localStorage.removeItem('chartStartDate');
    localStorage.removeItem('chartEndDate');

    setStartDate(today);
    setEndDate(yesterday);

    setChartData([]);

    getDataForDateRange(today, yesterday).then(data => {
      setChartData(data);
    });
  };

  const noData = !chartData || chartData.length === 0 || chartData.every(d => (d.value ?? 0) === 0);

  return (
    <div className="bg-white rounded-xl shadow-md p-4 w-full sm:w-[48%] lg:w-[30%] min-w-[250px] h-[350px] flex flex-col relative">
      <div className="flex justify-between items-center mb-2">
        <button
          type="button"
          className="text-white px-2 py-2 rounded-lg transition-colors"
          onClick={() => onShowMore('chart4')}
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
          data-categorybtn
          onClick={() => {
            setIsCalendarOpen((v) => !v);
          }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-more-vertical">
            <circle cx="12" cy="12" r="1"></circle>
            <circle cx="12" cy="5" r="1"></circle>
            <circle cx="12" cy="19" r="1"></circle>
          </svg>
        </div>
        <div
          className={`calendar-error absolute right-0 top-12 bg-white border border-gray-200 rounded-xl shadow-xl p-4 w-72 transition-all duration-200 ${isCalendarOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}
          id="calendar4-local"
          ref={calendarRef}
        >
          <p className="text-sm font-semibold text-gray-800 mb-2">Enter Start Date</p>
          <input type="datetime-local" className="date-input border font-medium border-gray-300 rounded px-2 py-1 mb-2 w-full text-sm" value={startDate} onChange={e => setStartDate(e.target.value)} placeholder="Start Date" />
          <p className="text-sm font-semibold text-gray-800 mb-2">Enter End Date</p>
          <input type="datetime-local" className="date-input border font-medium border-gray-300 rounded px-2 py-1 mb-2 w-full text-sm" value={endDate} onChange={e => setEndDate(e.target.value)} placeholder="End Date" />
          <div className='flex justify-between gap-2'>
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
              className="w-1/2 bg-orange-800 rounded-lg px-2 py-1 font-medium text-sm text-white"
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
        {!loading && !error && noData && (
          <div className="text-gray-500 text-sm">There is no data</div>
        )}
        {!loading && !error && !noData && (
          <div className="w-full h-full " ref={chartRef}></div>
        )}
      </div>
    </div>
  );
};

export default ChartMostVisitedCategories;
