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

const ChartMostVisitedURLs = ({ MY_COLOR, onShowMore }) => {
  const chartRef = useRef(null);
  const chartInstanceRef = useRef(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [type, setType] = useState('chart3');
  const calendarRef = useRef(null);
  const [startDate, setStartDate] = useState(getTodayDateTime());
  const [endDate, setEndDate] = useState(getTomorrowDateTime());
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const getDataForDateRange = (start, end, fetchType) => {
    setIsLoading(true);
    const endpoint = fetchType === 'chart3' ? 'getTopVisitedUrls' : 'getTopVisitedUrlsPerUser';
    const ProjectId = 94;

    return fetch(`${import.meta.env.VITE_API_URL}/${endpoint}?projectId=${ProjectId}&start_time=${start.slice(0, 10)}&end_time=${end.slice(0, 10)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })
      .then(response => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then(data => {
        setIsLoading(false);
        if (!data || !data.topUrls || data.topUrls.length === 0) {
          return []; // Return empty array if no data
        }
        // Map the data to the format expected by the chart
        return data.topUrls.map(item => ({
          x: item.url,
          value: Number(item.count)
        }));
      })
      .catch(error => {
        console.error(`Error fetching ${endpoint} data:`, error);
        setIsLoading(false);
        return []; // Return empty array on error
      });
  };

  useEffect(() => {
    getDataForDateRange(startDate, endDate, type).then(data => {
      setChartData(data);
    });
  }, [type]); // Dependency array includes 'type' to refetch on change

  useEffect(() => {
    if (chartRef.current && !isLoading) {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.dispose();
        chartInstanceRef.current = null;
      }

      const noData = !chartData || chartData.length === 0;
      if (noData) return;
      
      const chart = anychart.pie3d(chartData);
      chart.innerRadius(type === 'chart3b' ? '30%' : '0%');
      chart.title({
        text: type === 'chart3' ? 'Most Visited URLs' : 'Most Visited URLs (Unique Users)',
        fontSize: '0.8rem',
        fontWeight: '400',
        fontFamily: 'Roboto, sans-serif',
        fontColor: 'black',
        hAlign: 'center',
        vAlign: 'top',
      });
      chart.container(chartRef.current);
      chart.draw();
      chartInstanceRef.current = chart;
    }
  }, [chartData, isLoading, type]);

  useEffect(() => {
    const onWinClick = (e) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target) && !e.target.closest('[data-urlbtn]')) {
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
    getDataForDateRange(startDate, endDate, type).then(data => {
      setChartData(data);
    });
  };

  const noData = !chartData || chartData.length === 0;

  return (
    <div className="bg-white rounded-xl shadow-md p-4 w-full sm:w-[48%] lg:w-[30%] min-w-[250px] h-[350px] flex flex-col relative">
      <div className="flex justify-between items-center mb-2">
        <button
          type="button"
          className="text-white px-2 py-2 rounded-lg transition-colors"
          onClick={() => onShowMore(type)}
          style={{ backgroundColor: MY_COLOR.orange[800], color: 'white' }}
        >
          Show More
        </button>
        <div className="flex items-center">
            <button
                type="button"
                className="text-white px-2 py-2 rounded-lg transition-colors"
                onClick={() => setType(type === 'chart3' ? 'chart3b' : 'chart3')}
                style={{ backgroundColor: MY_COLOR.orange[800], color: 'white' }}
            >
                {type === 'chart3' ? 'Unique Users' : 'All Users'}
            </button>
            <div className="popupcalendar relative z-10 ml-2">
                <div
                    className="more-button bg-gray-100 rounded-full w-9 h-9 flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors"
                    data-urlbtn
                    onClick={() => setIsCalendarOpen((v) => !v)}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-more-vertical">
                        <circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle>
                    </svg>
                </div>
                <div
                    className={`calendar-error absolute right-0 top-12 bg-white border border-gray-200 rounded-xl shadow-xl p-4 w-72 transition-all duration-200 ${isCalendarOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}
                    id="calendar3-local"
                    ref={calendarRef}
                >
                  <p className="text-sm font-semibold text-gray-800 mb-2">Select Date Range</p>
                  <input type="datetime-local" className="date-input border font-medium border-gray-300 rounded px-2 py-1 mb-2 w-full text-sm" value={startDate} onChange={e => setStartDate(e.target.value)} />
                  <input type="datetime-local" className="date-input border font-medium border-gray-300 rounded px-2 py-1 mb-4 w-full text-sm" value={endDate} onChange={e => setEndDate(e.target.value)} />
                  <div className='flex justify-between gap-2'>
                      <button type="button" className="w-full text-white px-3 py-2 rounded-lg text-sm transition-colors" onClick={handleShow} style={{ backgroundColor: MY_COLOR.orange[800] }}>
                          Show
                      </button>
                  </div>
                </div>
            </div>
        </div>
      </div>
      <div className="mb-2">
        <h2 className="text-lg font-semibold text-gray-800 whitespace-normal">
          {type === 'chart3' ? 'Most Visited URLs' : 'Most Visited URLs (Unique Users)'}
        </h2>
      </div>
      
      <div className="flex-grow flex items-center justify-center">
        {isLoading ? (
          <div className="text-gray-500">Loading Chart...</div>
        ) : noData ? (
          <div className="text-gray-500 text-center px-4">No data available for the selected period.</div>
        ) : (
          <div className="w-full h-full" ref={chartRef}></div>
        )}
      </div>
    </div>
  );
};

export default ChartMostVisitedURLs;