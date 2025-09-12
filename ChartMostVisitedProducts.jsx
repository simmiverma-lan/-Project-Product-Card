import React, { useEffect, useRef, useState } from 'react';
import anychart from 'anychart';

function getTodayDateTime() {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now.toISOString().slice(0, 16);
}

function getYesterdayDateTime() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(23, 59, 0, 0);
  return yesterday.toISOString().slice(0, 16);
}

const ChartMostVisitedProducts = ({ MY_COLOR, onShowMore }) => {
  const chartRef = useRef(null);
  const chartInstanceRef = useRef(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const calendarRef = useRef(null);
  
  const [startDate, setStartDate] = useState(() => {
    const savedDate = localStorage.getItem('productChartStartDate');
    return savedDate || getTodayDateTime();
  });
  const [endDate, setEndDate] = useState(() => {
    const savedDate = localStorage.getItem('productChartEndDate');
    return savedDate || getYesterdayDateTime();
  });
  
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [chartTitle, setChartTitle] = useState('');
  const ProjectId = 94;

  useEffect(() => {
    localStorage.setItem('productChartStartDate', startDate);
  }, [startDate]);
  
  useEffect(() => {
    localStorage.setItem('productChartEndDate', endDate);
  }, [endDate]);

  function getDataForDateRange(start, end) {
    setIsLoading(true);
    return fetch(`${import.meta.env.VITE_API_URL}/getQAdata`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        projectId: ProjectId,
        start_time: start.slice(0, 10),
        end_time: end.slice(0, 10),
      }),
    })
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      setIsLoading(false);
      const products = data.Product || {};
      const transformedData = Object.keys(products)
        .filter((key) => key !== 'totalCount')
        .map((product) => ({
          x: product,
          value: products[product].totalCount,
        }));
      
      if (!transformedData || transformedData.length === 0) {
        return [];
      }
      return transformedData;
    })
    .catch(error => {
      console.error('Error fetching visited products data:', error);
      setIsLoading(false);
      return [];
    });
  }

  useEffect(() => {
    const name = [94, 105].includes(parseInt(ProjectId)) ? 'Most Visited Blogs' : 'Most Visited Products';
    setChartTitle(name);

    getDataForDateRange(startDate, endDate).then(data => {
      setChartData(data);
    });
  }, []);

  useEffect(() => {
    if (chartRef.current && !isLoading) {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.dispose();
      }

      const noData = !chartData || chartData.length === 0;
      if (noData) {
        chartRef.current.innerHTML = `<div class="text-gray-500 text-center px-4">No data available for the selected period.</div>`;
        return;
      }
      
      const chart = anychart.pie3d(chartData);
      chart.innerRadius('30%');
      
      chart.container(chartRef.current);
      chart.draw();
      chartInstanceRef.current = chart;
    }
  }, [chartData, isLoading, chartTitle]);

  useEffect(() => {
    const onWinClick = (e) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target) && !e.target.closest('[data-productbtn]')) {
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
    
    localStorage.removeItem('productChartStartDate');
    localStorage.removeItem('productChartEndDate');
    
    setStartDate(today);
    setEndDate(yesterday);
    getDataForDateRange(today, yesterday).then(data => {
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
          onClick={() => onShowMore('chart2')}
          style={{ backgroundColor: MY_COLOR.orange[800], color: 'white' }}
        >
          Show More
        </button>
        <div className="popupcalendar relative z-10">
          <div
            className="more-button bg-gray-100 rounded-full w-9 h-9 flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors"
            data-productbtn
            onClick={() => setIsCalendarOpen((v) => !v)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-more-vertical"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
          </div>
          <div
            ref={calendarRef}
            className={`calendar-error absolute right-0 top-12 bg-white border border-gray-200 rounded-xl shadow-xl p-4 w-72 transition-all duration-200 ${isCalendarOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}
          >
            <p className="text-sm font-semibold text-gray-800 mb-2">Enter Start Date</p>
            <input type="datetime-local" className="date-input border font-medium border-gray-300 rounded px-2 py-1 mb-2 w-full text-sm" value={startDate} onChange={e => setStartDate(e.target.value)} />
            <p className="text-sm font-semibold text-gray-800 mb-2">Enter End Date</p>
            <input type="datetime-local" className="date-input border font-medium border-gray-300 rounded px-2 py-1 mb-4 w-full text-sm" value={endDate} onChange={e => setEndDate(e.target.value)} />
            <div className='flex justify-between gap-2'>
              <button type="button" className="w-full text-white px-3 py-2 rounded-lg text-sm transition-colors" onClick={handleShow} style={{ backgroundColor: MY_COLOR.orange[800] }}>
                Show
              </button>
              <button
                type="button"
                className="w-1/2 bg-orange-800 rounded-lg px-2 py-1 font-medium text-sm text-white"
                style={{ backgroundColor: MY_COLOR.orange[800] }}
                onClick={handleClear}
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      </div>
      {!isLoading && (
        <div className="mb-2">
          <h2 className="text-lg font-medium  text-gray-800 whitespace-normal text-center">{chartTitle}</h2>
        </div>
      )}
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

export default ChartMostVisitedProducts;
