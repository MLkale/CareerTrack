
import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid
} from 'recharts';

const COLORS = [
    '#4f46e5',
    '#0ea5e9',
    '#f59e0b',
    '#8b5cf6',
    '#10b981',
    '#ef4444',
    '#64748b'
];

function DashboardCharts({ dashboard }) {
    if (!dashboard) {
        return null;
    }

    const statusData = [
        { name: 'Applied', value: dashboard.applied || 0 },
        { name: 'Assessment', value: dashboard.assessment || 0 },
        {
            name: 'Interview Scheduled',
            value: dashboard.interviewScheduled || 0
        },
        {
            name: 'Interview Cleared',
            value: dashboard.interviewCleared || 0
        },
        { name: 'Offer Received', value: dashboard.offerReceived || 0 },
        { name: 'Rejected', value: dashboard.rejected || 0 },
        { name: 'Joined', value: dashboard.joined || 0 }
    ];

    const total = dashboard.totalApplications || 0;

    return (
        <div className="dashboard-charts">
            <div className="chart-card">
                <h5>Application Status Distribution</h5>

                {total === 0 ? (
                    <p className="text-muted">No application data available yet.</p>
                ) : (
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={statusData}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                outerRadius={100}
                                label
                            >
                                {statusData.map((entry, index) => (
                                    <Cell
                                        key={entry.name}
                                        fill={COLORS[index % COLORS.length]}
                                    />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                )}
            </div>

            <div className="chart-card">
                <h5>Applications by Status</h5>

                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={statusData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                            dataKey="name"
                            angle={-20}
                            textAnchor="end"
                            height={75}
                            interval={0}
                        />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar
                            dataKey="value"
                            fill="#4f46e5"
                            radius={[6, 6, 0, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

export default DashboardCharts;
