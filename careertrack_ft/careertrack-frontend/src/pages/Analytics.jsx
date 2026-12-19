
import { useEffect, useState } from 'react';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    LineChart,
    Line
} from 'recharts';

import analyticsService from '../services/analyticsService';

function Analytics() {

    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            setError('');

            const data = await analyticsService.getAnalytics();
            setAnalytics(data);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load analytics. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="container-fluid py-4">
                <p>Loading analytics...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container-fluid py-4">
                <div className="alert alert-danger">
                    {error}
                </div>
                <button
                    className="btn btn-primary"
                    onClick={fetchAnalytics}
                >
                    Retry
                </button>
            </div>
        );
    }

    if (!analytics) {
        return <p className="p-4">No analytics available.</p>;
    }

    const cards = [
        {
            title: 'Total Applications',
            value: analytics.totalApplications,
            color: 'primary'
        },
        {
            title: 'Interview Applications',
            value: analytics.interviewApplications,
            color: 'info'
        },
        {
            title: 'Offers Received',
            value: analytics.offersReceived,
            color: 'success'
        },
        {
            title: 'Rejected Applications',
            value: analytics.rejectedApplications,
            color: 'danger'
        },
        {
            title: 'Interview Conversion',
            value: `${analytics.interviewConversionRate}%`,
            color: 'warning'
        },
        {
            title: 'Offer Success Rate',
            value: `${analytics.offerSuccessRate}%`,
            color: 'success'
        }
    ];

    return (
        <div className="container-fluid py-4 analytics-page">

            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
                <div>
                    <h2 className="fw-bold mb-1">Application Analytics</h2>
                    <p className="text-muted mb-0">
                        Track your job search performance.
                    </p>
                </div>

                <button
                    className="btn btn-outline-primary"
                    onClick={fetchAnalytics}
                >
                    Refresh Analytics
                </button>
            </div>

            {/* Summary Cards */}
            <div className="row g-3 mb-4">

                {cards.map((card, index) => (
                    <div className="col-12 col-sm-6 col-xl-4" key={index}>
                        <div className="card border-0 shadow-sm h-100">
                            <div className="card-body">
                                <p className="text-muted mb-2">
                                    {card.title}
                                </p>

                                <h3 className={`fw-bold text-${card.color} mb-0`}>
                                    {card.value}
                                </h3>
                            </div>
                        </div>
                    </div>
                ))}

            </div>

            {/* Monthly Applications Chart */}
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body">
                    <h5 className="fw-bold mb-4">
                        Monthly Application Trends
                    </h5>

                    <div style={{ width: '100%', height: 320 }}>
                        <ResponsiveContainer>
                            <LineChart data={analytics.monthlyTrends}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="month" />
                                <YAxis allowDecimals={false} />
                                <Tooltip />
                                <Legend />
                                <Line
                                    type="monotone"
                                    dataKey="applications"
                                    name="Applications"
                                    stroke="#0d6efd"
                                    strokeWidth={3}
                                    activeDot={{ r: 7 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Company Statistics Chart */}
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body">
                    <h5 className="fw-bold mb-4">
                        Company-wise Statistics
                    </h5>

                    {analytics.companyStatistics.length === 0 ? (
                        <p className="text-muted">
                            No company statistics available yet.
                        </p>
                    ) : (
                        <div style={{ width: '100%', height: 350 }}>
                            <ResponsiveContainer>
                                <BarChart
                                    data={analytics.companyStatistics}
                                >
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis
                                        dataKey="companyName"
                                        interval={0}
                                        angle={-20}
                                        textAnchor="end"
                                        height={80}
                                    />
                                    <YAxis allowDecimals={false} />
                                    <Tooltip />
                                    <Legend />
                                    <Bar
                                        dataKey="applications"
                                        name="Applications"
                                        fill="#0d6efd"
                                    />
                                    <Bar
                                        dataKey="interviews"
                                        name="Interviews"
                                        fill="#0dcaf0"
                                    />
                                    <Bar
                                        dataKey="offers"
                                        name="Offers"
                                        fill="#198754"
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>
            </div>

        </div>
    );
}

export default Analytics;
