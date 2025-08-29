import React, { useEffect, useRef, useState } from 'react';
import anychart from 'anychart';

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

const ChartMostVisitedCategories = ({ MY_COLOR, onShowMore }) => {
  const chartRef = useRef(null);
  const chartInstanceRef = useRef(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const calendarRef = useRef(null);
  const [startDate, setStartDate] = useState(getTodayDateTime());
  const [endDate, setEndDate] = useState(getTomorrowDateTime());
  const [chartData, setChartData] = useState([]);

  function getDataForDateRange(start, end) {
    return fetch(`${import.meta.env.VITE_API_URL}/api/visited-categories?start=${start}&end=${end}`)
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
        if (!data || data.length === 0) {
          return [];
        }
        return data.map(item => ({
          x: item.category || item.name,
          value: item.visits || item.value
        }));
      })
      .catch(error => {
        if (import.meta.env.DEV) {
          console.warn('API endpoint not available (development mode):', error.message);
        } else {
          console.error('Error fetching visited categories data:', error);
        }
        return [];
      });
  }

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
        fontSize: '0.8rem',
        fontWeight: '400',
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
      <div className="mb-2">
        <h2 className="text-lg font-semibold text-gray-800 whitespace-normal">Most Visited Categories</h2>
      </div>
      <div className="popupcalendar absolute top-3 right-3 z-10">
        <div
          className="more-button bg-gray-100 rounded-full w-9 h-9 flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors"
          data-categorybtn
          onClick={() => {
            setStartDate(getTodayDateTime());
            setEndDate(getTomorrowDateTime());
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
            >
              Show
            </button>
            <button
              type="button"
              className="w-1/2 bg-orange-800 rounded-lg px-2 py-1 font-medium text-sm text-white"
              style={{ backgroundColor: MY_COLOR.orange[800] }}
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); setStartDate(getTodayDateTime()); setEndDate(getTomorrowDateTime()); }}
            >
              Clear
            </button>
          </div>
        </div>
      </div>
      {noData && (
        <div className="flex items-center justify-center w-full h-[300px] text-gray-500 text-sm">There is no data</div>
      )}
      <div className={`graphtwochart flex items-center justify-center w-full h-[300px] ${noData ? 'hidden' : ''}`} ref={chartRef}></div>
    </div>
  );
};

export default ChartMostVisitedCategories;
