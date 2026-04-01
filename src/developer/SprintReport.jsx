import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../shared/services/api';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export default function SprintReport() {
  const { sprintId } = useParams();
  const [report, setReport] = useState(null);
  const [burndown, setBurndown] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReport();
  }, [sprintId]);

  const fetchReport = async () => {
    try {
      const [reportRes, burndownRes] = await Promise.all([
        api.get(`/developer/sprints/${sprintId}/report`),
        api.get(`/developer/sprints/${sprintId}/burndown`)
      ]);

      setReport(reportRes.data);
      setBurndown(burndownRes.data.burndown);
    } catch (error) {
      console.error('Failed to fetch sprint report:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const completionPercentage = report.stats.total_issues > 0
    ? Math.round((report.stats.completed_issues / report.stats.total_issues) * 100)
    : 0;

  const pointsCompletionPercentage = report.stats.total_points > 0
    ? Math.round((report.stats.completed_points / report.stats.total_points) * 100)
    : 0;

  // Burndown Chart Data
  const burndownChartData = {
    labels: burndown?.map(b => new Date(b.date).toLocaleDateString()) || [],
    datasets: [
      {
        label: 'Remaining Points',
        data: burndown?.map(b => b.remaining_points) || [],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.3
      },
      {
        label: 'Ideal Burndown',
        data: burndown?.map((b, i) => {
          const total = report.stats.total_points;
          const days = burndown.length;
          return total - (total / days) * (i + 1);
        }) || [],
        borderColor: 'rgb(156, 163, 175)',
        borderDash: [5, 5],
        backgroundColor: 'transparent',
        tension: 0.3
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top'
      },
      title: {
        display: true,
        text: 'Sprint Burndown Chart'
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Sprint Report</h1>
        <p className="text-gray-600 mt-1">{report.sprint.name}</p>
      </div>

      {/* Sprint Info */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div>
            <p className="text-sm text-gray-600">Start Date</p>
            <p className="text-lg font-semibold text-gray-900">
              {new Date(report.sprint.start_date).toLocaleDateString()}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">End Date</p>
            <p className="text-lg font-semibold text-gray-900">
              {new Date(report.sprint.end_date).toLocaleDateString()}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Status</p>
            <span className={`inline-block mt-1 px-3 py-1 rounded-full text-sm font-medium ${
              report.sprint.status === 'active'
                ? 'bg-blue-100 text-blue-800'
                : report.sprint.status === 'completed'
                ? 'bg-green-100 text-green-800'
                : 'bg-gray-100 text-gray-800'
            }`}>
              {report.sprint.status}
            </span>
          </div>
          <div>
            <p className="text-sm text-gray-600">Days Remaining</p>
            <p className="text-lg font-semibold text-gray-900">
              {report.sprint.days_remaining || 'N/A'}
            </p>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm font-medium text-gray-600 mb-4">Issue Completion</h3>
          <div className="flex items-end justify-between mb-2">
            <div className="text-3xl font-bold text-gray-900">
              {report.stats.completed_issues}
            </div>
            <div className="text-sm text-gray-600">
              / {report.stats.total_issues}
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-green-600 h-2 rounded-full transition-all"
              style={{ width: `${completionPercentage}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-600 mt-2">{completionPercentage}% Complete</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm font-medium text-gray-600 mb-4">Story Points</h3>
          <div className="flex items-end justify-between mb-2">
            <div className="text-3xl font-bold text-blue-600">
              {report.stats.completed_points}
            </div>
            <div className="text-sm text-gray-600">
              / {report.stats.total_points}
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${pointsCompletionPercentage}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-600 mt-2">{pointsCompletionPercentage}% Points Done</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm font-medium text-gray-600 mb-4">Incomplete</h3>
          <div className="text-3xl font-bold text-orange-600">
            {report.stats.incomplete_issues}
          </div>
          <p className="text-sm text-gray-600 mt-2">
            {report.stats.incomplete_points} points remaining
          </p>
        </div>
      </div>

      {/* Burndown Chart */}
      {burndown && burndown.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div style={{ height: '400px' }}>
            <Line data={burndownChartData} options={chartOptions} />
          </div>
        </div>
      )}

      {/* Issues by Type */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Issues by Type</h3>
          <div className="space-y-3">
            {report.byType.map((item) => (
              <div key={item.type} className="flex items-center justify-between">
                <span className="text-sm text-gray-700 capitalize">{item.type}</span>
                <span className="text-sm font-semibold text-gray-900">{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Issues by Status</h3>
          <div className="space-y-3">
            {report.byStatus.map((item) => (
              <div key={item.status} className="flex items-center justify-between">
                <span className="text-sm text-gray-700">{item.status}</span>
                <span className="text-sm font-semibold text-gray-900">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}