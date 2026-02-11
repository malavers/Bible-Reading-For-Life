/*
 * =======================================================
 * @namespace app.charts
 * @version 1.1.0+260209-0431
 * @description CSP-safe lightweight canvas charts
 * @code_lines 142
 * =======================================================
 */

import { toDayId } from '../core/utils.js';

export function renderCharts(container, chart) {
  if (!(container instanceof HTMLElement)) {
    console.error('renderCharts: container is not a valid DOM element');
    return;
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.min(400, window.innerWidth * 0.9); // Responsive
  canvas.height = 140;
  container.appendChild(canvas);

  if (!(canvas instanceof HTMLCanvasElement)) {
    console.error('renderCharts: Failed to create canvas element');
    return;
  }

  tryRenderContext(canvas, chart);
}

function tryRenderContext(canvas, chart) {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    console.error('tryRenderContext: getContext("2d") failed - not a canvas context');
    canvas.parentElement.innerHTML += '<p class="chart-fallback">Chart unavailable (browser issue)</p>';
    return;
  }

  // Common setup
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Draw axes (adjust labels based on chart type)
  let xLabel = 'Time';
  let yLabel = 'Value';
  if (chart.chartType === 'bar') {
    xLabel = 'Weeks';
    yLabel = '% Complete';
  } // Add more customizations if needed
  drawAxes(ctx, w, h, xLabel, yLabel);

  // Route to specific drawer
  try {
    switch (chart.chartType) {
      case 'line':
        drawLineChart(ctx, chart.data.labels, chart.data.values);
        break;
      case 'bar':
        drawBarChart(ctx, chart.data.labels, chart.data.values);
        break;
      case 'timeline':
        drawTimelineChart(ctx, chart.data.labels, chart.data.values);
        break;
      default:
        console.warn(`Unsupported chart type: ${chart.chartType}`);
    }
  } catch (e) {
    console.error('Chart drawing error:', e);
  }
}


function getCssVar(name, fallback) {
  return getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim() || fallback;
}

function drawAxes(ctx, w, h, xLabel, yLabel) {
  if (!ctx || typeof ctx.beginPath !== 'function') {
    console.error('drawAxes: Invalid context');
    return;
  }

  ctx.strokeStyle = '#888';
  ctx.lineWidth = 1;

  // Y axis
  ctx.beginPath();
  ctx.moveTo(40, 20);
  ctx.lineTo(40, h - 30);
  ctx.stroke();

  // X axis
  ctx.beginPath();
  ctx.moveTo(40, h - 30);
  ctx.lineTo(w - 20, h - 30);
  ctx.stroke();

  ctx.fillStyle = '#888';
  ctx.font = '11px sans-serif';

  if (yLabel) {
    ctx.save();
    ctx.translate(15, h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(yLabel, 0, 0);
    ctx.restore();
  }

  if (xLabel) {
    ctx.fillText(xLabel, w / 2 - 20, h - 10);
  }
}

/**
 * Draw monthly completion rate line
 * @param {CanvasRenderingContext2D} ctx
 * @param {{ month: string, total: number, completed: number }[]} monthlyData
 */
export function drawMonthlyChart(ctx, monthlyData) {
  if (!ctx || typeof ctx.beginPath !== 'function') {
    console.error('drawMonthlyChart: Invalid context');
    return;
  }
  if (!Array.isArray(monthlyData) || monthlyData.length < 2) {
    return;
  }

  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  ctx.clearRect(0, 0, w, h);
  drawAxes(ctx, w, h, 'Months', 'Completion');

  const strokeColor = getCssVar('--primary', '#4a6da7');

  ctx.beginPath();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2;

  monthlyData.forEach((m, i) => {
    const rate =
      m.total > 0 ? m.completed / m.total : 0;

    const x = (i / (monthlyData.length - 1)) * w;
    const y = h - rate * (h - 8);

    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });

  ctx.stroke();
}

/**
 * Draw line chart (e.g., verses over time)
 * @param {CanvasRenderingContext2D} ctx
 * @param {string[]} labels
 * @param {number[]} values
 */
export function drawLineChart(ctx, labels, values) {
  if (!ctx || typeof ctx.beginPath !== 'function') {
    console.error('drawLineChart: Invalid context');
    return;
  }
  if (!Array.isArray(labels) || !Array.isArray(values) || labels.length < 2) {
    return;
  }

  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  ctx.clearRect(0, 0, w, h);
  drawAxes(ctx, w, h, 'Time', 'Value');

  const strokeColor = getCssVar('--primary', '#4a6da7');
  const maxValue = Math.max(...values);

  ctx.beginPath();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2;

  values.forEach((value, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = maxValue > 0 ? h - (value / maxValue) * (h - 8) : h;

    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });

  ctx.stroke();
}

/**
 * Draw bar chart for weekly data (e.g., completion % per week)
 * @param {CanvasRenderingContext2D} ctx
 * @param {string[]} labels
 * @param {number[]} values
 */
export function drawBarChart(ctx, labels, values) {
  if (!ctx || typeof ctx.beginPath !== 'function') {
    console.error('drawBarChart: Invalid context');
    return;
  }
  if (!Array.isArray(labels) || !Array.isArray(values) || values.length === 0) {
    return;
  }

  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  ctx.clearRect(0, 0, w, h);
  drawAxes(ctx, w, h, 'Weeks', '% Complete');

  const fillColor = getCssVar('--primary', '#4a6da7');
  const barWidth = w / values.length * 0.6;
  const barGap = w / values.length * 0.4;

  values.forEach((value, i) => {
    const barHeight = value * (h - 8);
    const x = i * (barWidth + barGap) + barGap / 2;
    const y = h - barHeight;

    ctx.fillStyle = fillColor;
    ctx.fillRect(x, y, barWidth, barHeight);
  });
}

function drawTimelineChart(ctx, labels, timestamps) {
  if (!ctx || typeof ctx.beginPath !== 'function') {
    console.error('drawTimelineChart: Invalid context');
    return;
  }

  const min = Math.min(...timestamps);
  const max = Math.max(...timestamps);

  labels.forEach((label, i) => {
    const x = ((timestamps[i] - min) / (max - min || 1)) * ctx.canvas.width;
    ctx.fillText(label, x, ctx.canvas.height / 2);
    ctx.beginPath();
    ctx.arc(x, ctx.canvas.height / 2 + 10, 4, 0, Math.PI * 2);
    ctx.fill();
  });
}

window.renderCharts = renderCharts;

// eof