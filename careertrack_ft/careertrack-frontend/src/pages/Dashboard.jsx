
import { useEffect, useState } from 'react';
import {
    BriefcaseBusiness,
    FileText,
    ClipboardCheck,
    CalendarDays,
    CheckCircle,
    Trophy,
    XCircle,
    UserRound,
    LoaderCircle,
    UserCheck
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import dashboardService from '../services/dashboardService';
import DashboardCharts from '../components/DashboardCharts';
import FollowUpReminders from '../components/FollowUpReminders';
import NotificationSettings from '../components/NotificationSettings';

const Dashboard = () => {

    const { user } = useAuth();

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const data = await dashboardService.getDashboard();
                setDashboard(data);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load dashboard data.'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    const statistics = dashboard ? [
        {
            title: 'Total Applications',
            value: dashboard.totalApplications,
            icon: BriefcaseBusiness,
            color: 'primary'
        },
        {
            title: 'Applied',
            value: dashboard.applied,
            icon: FileText,
            color: 'info'
        },
        {
            title: 'Assessment',
            value: dashboard.assessment,
            icon: ClipboardCheck,
            color: 'warning'
        },
        {
            title: 'Interviews Scheduled',
            value: dashboard.interviewScheduled,
            icon: CalendarDays,
            color: 'primary'
        },
        {
            title: 'Interviews Cleared',
            value: dashboard.interviewCleared,
            icon: CheckCircle,
            color: 'success'
        },
        {
            title: 'Offers Received',
            value: dashboard.offerReceived,
            icon: Trophy,
            color: 'success'
        },
        {
            title: 'Rejected',
            value: dashboard.rejected,
            icon: XCircle,
            color: 'danger'
        },
        {
            title: 'Joined',
            value: dashboard.joined,
            icon: UserCheck,
            color: 'success'
        }
    ] : [];

    const formatDate = (date) => {
        return new Date(date).toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short'
        });
    };

    return (
        <div className="dashboard-page">

            <header className="dashboard-header">
                <div>
                    <h2>Dashboard</h2>
                    <p>Track your job search progress.</p>
                </div>

                <div className="user-info">
                    <div className="user-avatar">
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <span>{user?.name || 'User'}</span>
                </div>
            </header>

            {loading && (
                <div className="dashboard-message">
                    <LoaderCircle className="spinner" />
                    <p>Loading dashboard...</p>
                </div>
            )}

            {!loading && error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {!loading && dashboard && (
                <>
                    <section className="stats-grid">
                        {statistics.map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    className="stat-card"
                                    key={item.title}
                                >
                                    <div className={`stat-icon ${item.color}`}>
                                        <Icon size={23} />
                                    </div>

                                    <div>
                                        <p>{item.title}</p>
                                        <h3>{item.value ?? 0}</h3>
                                    </div>
                                </div>
                            );
                        })}
                    </section>

                    {/* Dashboard Charts */}
                    <DashboardCharts dashboard={dashboard} />

                    <FollowUpReminders />
                    <NotificationSettings />

                    {/* Upcoming Interviews */}
                    <section className="dashboard-panel">
                        <div className="panel-heading">
                            <div>
                                <h4>Upcoming Interviews</h4>
                                <p>Your next interview schedules</p>
                            </div>
                        </div>

                        {dashboard.upcomingInterviews?.length > 0 ? (
                            <div className="table-responsive">
                                <table className="table align-middle">
                                    <thead>
                                        <tr>
                                            <th>Company</th>
                                            <th>Job Role</th>
                                            <th>Date & Time</th>
                                            <th>Interview Type</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {dashboard.upcomingInterviews.map(
                                            (interview) => (
                                                <tr key={interview.interviewId}>
                                                    <td>{interview.companyName}</td>
                                                    <td>{interview.jobRole}</td>
                                                    <td>
                                                        {formatDate(interview.interviewDate)}
                                                    </td>
                                                    <td>
                                                        <span className="interview-badge">
                                                            {interview.interviewType}
                                                        </span>
                                                    </td>
                                                </tr>
                                            )
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="empty-state">
                                <CalendarDays size={35} />
                                <p>No upcoming interviews.</p>
                                <span>
                                    Your scheduled interviews will appear here.
                                </span>
                            </div>
                        )}
                    </section>
                </>
            )}
        </div>
    );
};

export default Dashboard;
