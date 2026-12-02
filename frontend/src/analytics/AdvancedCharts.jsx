// frontend/src/components/analytics/AdvancedCharts.jsx
import React, { useState, useEffect } from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, ComposedChart, Scatter
} from 'recharts';
import { Card, Tabs, Tab, Spinner, Alert } from 'react-bootstrap';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export const AdvancedAnalyticsCharts = ({ data, loading, error }) => {
  const [activeTab, setActiveTab] = useState('trend');
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    if (data && data.length) {
      // Process data for charts
      const processed = processChartData(data);
      setChartData(processed);
    }
  }, [data]);

  const processChartData = (rawData) => {
    // Group by month/year
    const grouped = rawData.reduce((acc, item) => {
      const date = new Date(item.tanggal);
      const key = `${date.getFullYear()}-${date.getMonth() + 1}`;
      
      if (!acc[key]) {
        acc[key] = {
          period: key,
          count: 0,
          totalValue: 0,
          winnerCount: 0
        };
      }
      
      acc[key].count++;
      acc[key].totalValue += item.nilai || 0;
      if (item.pemenang) acc[key].winnerCount++;
      
      return acc;
    }, {});

    return Object.values(grouped).sort((a, b) => a.period.localeCompare(b.period));
  };

  if (loading) return <Spinner animation="border" />;
  if (error) return <Alert variant="danger">{error}</Alert>;

  return (
    <Card className="shadow-sm">
      <Card.Body>
        <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
          <Tab eventKey="trend" title="Trend">
            <ResponsiveContainer width="100%" height={400}>
              <ComposedChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="count" fill="#8884d8" name="Jumlah Paket" />
                <Line yAxisId="right" type="monotone" dataKey="totalValue" stroke="#82ca9d" name="Total Nilai (M)" />
              </ComposedChart>
            </ResponsiveContainer>
          </Tab>
          
          <Tab eventKey="distribution" title="Distribusi">
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                <Pie
                  data={chartData.slice(0, 5)}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={150}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {chartData.slice(0, 5).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Tab>
          
          <Tab eventKey="comparison" title="Perbandingan">
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#8884d8" name="Jumlah Paket" />
                <Bar dataKey="winnerCount" fill="#82ca9d" name="Jumlah Pemenang" />
              </BarChart>
            </ResponsiveContainer>
          </Tab>
        </Tabs>
      </Card.Body>
    </Card>
  );
};