// components/analytics/Charts.jsx
import { LineChart, BarChart, PieChart } from './CustomCharts';

const AnalyticsDashboard = () => (
  <div className="row">
    <div className="col-md-6">
      <LineChart title="Trend Harga Paket" />
    </div>
    <div className="col-md-6">
      <BarChart title="Distribusi Vendor" />
    </div>
  </div>
);