import React, { useEffect, useRef } from 'react';
import ApexCharts from 'apexcharts';

const ChartMostUsersUTM = ({ MY_COLOR, onShowMore }) => {
  const chartRef = useRef(null);
  useEffect(() => {
    if (!chartRef.current) return;
    const options = {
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
          hollow: { margin: 5, size: '30%', background: 'transparent' },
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
    const chart = new ApexCharts(chartRef.current, options);
    chart.render();
    return () => chart.destroy();
  }, []);

  return (
    <div className="bg-white rounded-xl shadow-md p-4 w-full sm:w-[48%] lg:w-[30%] min-w-[250px] h-[350px] flex flex-col relative">
      <div className="flex justify-between items-center mb-2">
        <button type="button" onClick={() => onShowMore('chart1')} style={{ backgroundColor: MY_COLOR.orange[800], color: 'white' }} className="text-white px-2 py-2 rounded-lg">Show More</button>
      </div>
      <h2 className="text-lg font-semibold text-gray-800 whitespace-normal">Most Users from UTM Source</h2>
      <div className="flex-grow flex items-center justify-center" ref={chartRef}></div>
    </div>
  );
};

export default ChartMostUsersUTM;


