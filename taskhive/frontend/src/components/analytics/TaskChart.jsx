import React, { useMemo } from 'react';
import Tooltip from '../common/Tooltip';
import './TaskChart.css';

// Simple bar chart component (no external dependencies)
const TaskChart = ({
  data = [],
  type = 'bar', // 'bar', 'donut', 'line'
  title,
  height = 200,
  showLegend = true,
  showLabels = true,
  colors = [],
  className = ''
}) => {
  const defaultColors = [
    'var(--accent-primary, #f4ffac)',
    '#22c55e',
    '#f59e0b',
    '#ef4444',
    '#3b82f6',
    '#8b5cf6',
    '#ec4899',
    '#06b6d4'
  ];

  const chartColors = colors.length > 0 ? colors : defaultColors;

  const maxValue = useMemo(() => {
    return Math.max(...data.map(item => item.value), 1);
  }, [data]);

  const total = useMemo(() => {
    return data.reduce((sum, item) => sum + item.value, 0);
  }, [data]);

  const renderBarChart = () => (
    <div className="chart-bar-container" style={{ height }}>
      <div className="chart-bars">
        {data.map((item, index) => {
          const percentage = (item.value / maxValue) * 100;
          const color = item.color || chartColors[index % chartColors.length];
          
          return (
            <Tooltip key={item.label} content={`${item.label}: ${item.value}`}>
              <div className="chart-bar-wrapper">
                <div 
                  className="chart-bar"
                  style={{ 
                    height: `${percentage}%`,
                    backgroundColor: color
                  }}
                >
                  {showLabels && item.value > 0 && (
                    <span className="chart-bar-value">{item.value}</span>
                  )}
                </div>
                <span className="chart-bar-label">{item.label}</span>
              </div>
            </Tooltip>
          );
        })}
      </div>
    </div>
  );

  const renderDonutChart = () => {
    let cumulativePercent = 0;
    
    const segments = data.map((item, index) => {
      const percent = total > 0 ? (item.value / total) * 100 : 0;
      const color = item.color || chartColors[index % chartColors.length];
      const startAngle = cumulativePercent * 3.6; // 360/100 = 3.6
      cumulativePercent += percent;
      
      return {
        ...item,
        percent,
        color,
        startAngle,
        endAngle: cumulativePercent * 3.6
      };
    });

    return (
      <div className="chart-donut-container" style={{ height }}>
        <div className="chart-donut">
          <svg viewBox="0 0 100 100" className="donut-svg">
            {segments.map((segment, index) => {
              if (segment.percent === 0) return null;
              
              const strokeDasharray = `${segment.percent} ${100 - segment.percent}`;
              const rotation = segment.startAngle - 90;
              
              return (
                <circle
                  key={index}
                  className="donut-segment"
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  stroke={segment.color}
                  strokeWidth="12"
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset="0"
                  transform={`rotate(${rotation} 50 50)`}
                  style={{ 
                    animationDelay: `${index * 0.1}s`
                  }}
                />
              );
            })}
          </svg>
          <div className="donut-center">
            <span className="donut-total">{total}</span>
            <span className="donut-label">Total</span>
          </div>
        </div>
        
        {showLegend && (
          <div className="chart-legend chart-legend-vertical">
            {segments.map((segment, index) => (
              <div key={index} className="legend-item">
                <span 
                  className="legend-color"
                  style={{ backgroundColor: segment.color }}
                />
                <span className="legend-label">{segment.label}</span>
                <span className="legend-value">{segment.value}</span>
                <span className="legend-percent">
                  ({segment.percent.toFixed(1)}%)
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderLineChart = () => {
    const padding = 30;
    const chartWidth = 400;
    const chartHeight = height - 40;
    const pointSpacing = (chartWidth - padding * 2) / Math.max(data.length - 1, 1);
    
    const points = data.map((item, index) => {
      const x = padding + index * pointSpacing;
      const y = chartHeight - padding - ((item.value / maxValue) * (chartHeight - padding * 2));
      return { x, y, ...item };
    });

    const linePath = points
      .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
      .join(' ');

    const areaPath = `${linePath} L ${points[points.length - 1]?.x || padding} ${chartHeight - padding} L ${padding} ${chartHeight - padding} Z`;

    return (
      <div className="chart-line-container" style={{ height }}>
        <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="line-svg">
          {/* Grid lines */}
          {[0, 25, 50, 75, 100].map((percent) => {
            const y = chartHeight - padding - (percent / 100) * (chartHeight - padding * 2);
            return (
              <g key={percent}>
                <line
                  x1={padding}
                  y1={y}
                  x2={chartWidth - padding}
                  y2={y}
                  className="grid-line"
                />
                <text x={padding - 5} y={y + 4} className="axis-label">
                  {Math.round((maxValue * percent) / 100)}
                </text>
              </g>
            );
          })}

          {/* Area fill */}
          <path d={areaPath} className="line-area" />

          {/* Line */}
          <path d={linePath} className="line-path" />

          {/* Points */}
          {points.map((point, index) => (
            <g key={index}>
              <circle
                cx={point.x}
                cy={point.y}
                r="4"
                className="line-point"
              />
              <text
                x={point.x}
                y={chartHeight - 10}
                className="axis-label x-label"
              >
                {point.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  };

  return (
    <div className={`task-chart task-chart-${type} ${className}`}>
      {title && <h3 className="chart-title">{title}</h3>}
      
      {type === 'bar' && renderBarChart()}
      {type === 'donut' && renderDonutChart()}
      {type === 'line' && renderLineChart()}

      {showLegend && type === 'bar' && (
        <div className="chart-legend">
          {data.map((item, index) => (
            <div key={index} className="legend-item">
              <span 
                className="legend-color"
                style={{ backgroundColor: item.color || chartColors[index % chartColors.length] }}
              />
              <span className="legend-label">{item.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TaskChart;
