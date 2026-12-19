
import { useEffect, useState } from 'react';
import {
    BellRing,
    CalendarDays,
    AlertCircle,
    Clock,
    CheckCircle,
    RotateCcw
} from 'lucide-react';

import applicationService from '../services/applicationService';

// Get local date in YYYY-MM-DD format
const getLocalDate = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};

// Default notification settings
const defaultSettings = {
    enabled: true,
    overdue: true,
    today: true,
    upcoming: true
};

const FollowUpReminders = () => {

    const [reminders, setReminders] = useState([]);
    const [settings, setSettings] = useState(() => {
        try {
            const saved = localStorage.getItem(
                'careertrack_notification_settings'
            );

            return saved
                ? { ...defaultSettings, ...JSON.parse(saved) }
                : defaultSettings;
        } catch {
            return defaultSettings;
        }
    });

    const [showCompleted, setShowCompleted] = useState(false);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);
    const [error, setError] = useState('');
    const [editingDateId, setEditingDateId] = useState(null);
    const [newFollowUpDate, setNewFollowUpDate] = useState('');

    // Fetch applications from backend
    const fetchReminders = async () => {
        try {
            setError('');

            const response = await applicationService.getAll();

            const applications = Array.isArray(response)
                ? response
                : [];

            // Only applications having a follow-up date
            const followUps = applications
                .filter(application => application.followUpDate)
                .sort((a, b) =>
                    a.followUpDate.localeCompare(b.followUpDate)
                );

            setReminders(followUps);

        } catch (err) {
            console.error('Error fetching reminders:', err);

            setError(
                err.response?.data?.message ||
                'Unable to load follow-up reminders.'
            );
        } finally {
            setLoading(false);
        }
    };

    // Load reminders
    useEffect(() => {
        fetchReminders();
    }, []);

    // Listen for notification setting changes
    useEffect(() => {

        const updateSettings = () => {
            try {
                const saved = localStorage.getItem(
                    'careertrack_notification_settings'
                );

                setSettings(
                    saved
                        ? { ...defaultSettings, ...JSON.parse(saved) }
                        : defaultSettings
                );

            } catch {
                setSettings(defaultSettings);
            }
        };

        window.addEventListener(
            'careertrack-settings-updated',
            updateSettings
        );

        return () => {
            window.removeEventListener(
                'careertrack-settings-updated',
                updateSettings
            );
        };

    }, []);

    // Determine reminder category
    const getReminderType = (date) => {

        const today = getLocalDate();

        if (date < today) return 'OVERDUE';
        if (date === today) return 'TODAY';

        return 'UPCOMING';
    };

    // Filter pending reminders according to settings
    const filteredReminders = reminders.filter(reminder => {

        if (!settings.enabled) return false;

        if (reminder.followUpCompleted) return false;

        const type = getReminderType(reminder.followUpDate);

        if (type === 'OVERDUE') return settings.overdue;
        if (type === 'TODAY') return settings.today;

        return settings.upcoming;
    });

    // Completed and pending reminder views
    const visibleReminders = showCompleted
        ? reminders.filter(reminder => reminder.followUpCompleted)
        : filteredReminders;

    // Format date
    const formatDate = (date) => {

        return new Date(`${date}T00:00:00`).toLocaleDateString(
            'en-IN',
            {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
            }
        );
    };

    // Reminder icon
    const getReminderIcon = (type) => {

        if (type === 'OVERDUE') {
            return <AlertCircle size={19} />;
        }

        if (type === 'TODAY') {
            return <Clock size={19} />;
        }

        return <CalendarDays size={19} />;
    };

    // Mark reminder as completed or pending
    const handleCompletion = async (id, completed) => {

        try {
            setUpdatingId(id);
            setError('');

            await applicationService.updateFollowUpCompletion(
                id,
                completed
            );

            await fetchReminders();

        } catch (err) {

            setError(
                err.response?.data?.message ||
                'Unable to update reminder.'
            );

        } finally {
            setUpdatingId(null);
        }
    };

    // Reschedule follow-up date
    const handleReschedule = async (reminder) => {

        if (!newFollowUpDate) {
            setError('Please select a follow-up date.');
            return;
        }

        if (newFollowUpDate < reminder.appliedDate) {
            setError(
                'Follow-up date cannot be before applied date.'
            );
            return;
        }

        try {
            setUpdatingId(reminder.applicationId);
            setError('');

            const existing = await applicationService.getById(
                reminder.applicationId
            );

            const payload = {
                companyName: existing.companyName,
                jobRole: existing.jobRole,
                location: existing.location,
                salary: existing.salary,
                jobLink: existing.jobLink,
                appliedDate: existing.appliedDate,
                followUpDate: newFollowUpDate,
                status: existing.status
            };

            await applicationService.update(
                reminder.applicationId,
                payload
            );

            setEditingDateId(null);
            setNewFollowUpDate('');

            await fetchReminders();

        } catch (err) {

            setError(
                err.response?.data?.message ||
                'Unable to reschedule follow-up.'
            );

        } finally {
            setUpdatingId(null);
        }
    };

    // Loading state
    if (loading) {
        return (
            <section className="dashboard-panel">
                <p>Loading follow-up reminders...</p>
            </section>
        );
    }

    return (
        <section className="dashboard-panel followup-panel">

            {/* Panel Header */}
            <div className="panel-heading">

                <div>
                    <h4>
                        <BellRing size={20} className="me-2" />
                        Follow-up Reminders
                    </h4>

                    <p>Manage your company follow-ups.</p>
                </div>

                <button
                    type="button"
                    className="btn btn-outline-primary btn-sm"
                    onClick={() => setShowCompleted(!showCompleted)}
                >
                    {showCompleted ? 'Pending' : 'Completed'}
                </button>

            </div>

            {/* Error Message */}
            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {/* Empty State */}
            {visibleReminders.length === 0 && (
                <div className="empty-state">

                    <CheckCircle size={35} />

                    <p>
                        {showCompleted
                            ? 'No completed reminders.'
                            : 'No pending follow-ups due soon.'}
                    </p>

                </div>
            )}

            {/* Reminder List */}
            {visibleReminders.length > 0 && (
                <div className="followup-list">

                    {visibleReminders.map(reminder => {

                        const reminderType = getReminderType(
                            reminder.followUpDate
                        );

                        return (

                            <div
                                className={`followup-item ${reminderType.toLowerCase()}`}
                                key={reminder.applicationId}
                            >

                                {/* Reminder Icon */}
                                <div className="followup-icon">
                                    {getReminderIcon(reminderType)}
                                </div>

                                {/* Reminder Details */}
                                <div className="followup-details">

                                    <strong>
                                        {reminder.companyName}
                                    </strong>

                                    <span>
                                        {reminder.jobRole}
                                    </span>

                                    {/* Date Editor */}
                                    {editingDateId === reminder.applicationId ? (

                                        <div className="followup-date-editor">

                                            <input
                                                type="date"
                                                className="form-control form-control-sm"
                                                value={newFollowUpDate}
                                                min={reminder.appliedDate}
                                                onChange={e =>
                                                    setNewFollowUpDate(e.target.value)
                                                }
                                            />

                                            <button
                                                type="button"
                                                className="btn btn-sm btn-primary"
                                                disabled={
                                                    updatingId === reminder.applicationId
                                                }
                                                onClick={() =>
                                                    handleReschedule(reminder)
                                                }
                                            >
                                                {updatingId === reminder.applicationId
                                                    ? 'Saving...'
                                                    : 'Save'}
                                            </button>

                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-secondary"
                                                onClick={() => {
                                                    setEditingDateId(null);
                                                    setNewFollowUpDate('');
                                                    setError('');
                                                }}
                                            >
                                                Cancel
                                            </button>

                                        </div>

                                    ) : (

                                        <small>
                                            Follow-up: {formatDate(reminder.followUpDate)}
                                        </small>

                                    )}

                                </div>

                                {/* Reminder Status */}
                                <span
                                    className={`followup-badge ${reminderType.toLowerCase()}`}
                                >
                                    {reminderType === 'TODAY'
                                        ? 'Due Today'
                                        : reminderType}
                                </span>

                                {/* Edit Follow-up Date */}
                                {!reminder.followUpCompleted &&
                                    editingDateId !== reminder.applicationId && (
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-primary"
                                            title="Reschedule follow-up"
                                            onClick={() => {
                                                setEditingDateId(
                                                    reminder.applicationId
                                                );
                                                setNewFollowUpDate(
                                                    reminder.followUpDate
                                                );
                                                setError('');
                                            }}
                                        >
                                            <CalendarDays size={16} />
                                        </button>
                                    )}

                                {/* Completion Button */}
                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline-success"
                                    disabled={
                                        updatingId === reminder.applicationId
                                    }
                                    onClick={() =>
                                        handleCompletion(
                                            reminder.applicationId,
                                            !reminder.followUpCompleted
                                        )
                                    }
                                    title={
                                        reminder.followUpCompleted
                                            ? 'Mark as pending'
                                            : 'Mark as completed'
                                    }
                                >
                                    {reminder.followUpCompleted
                                        ? <RotateCcw size={16} />
                                        : <CheckCircle size={16} />}
                                </button>

                            </div>
                        );
                    })}

                </div>
            )}

        </section>
    );
};

export default FollowUpReminders;
