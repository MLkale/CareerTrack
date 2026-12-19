
import { useEffect, useState } from 'react';
import { Bell, Save } from 'lucide-react';

import notificationService from '../services/notificationService';

const DEFAULT_SETTINGS = {
    enabled: true,
    overdue: true,
    today: true,
    upcoming: true
};

const NotificationSettings = () => {

    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                setError('');

                const data = await notificationService.getPreferences();

                setSettings({
                    enabled: data.enabled,
                    overdue: data.overdue,
                    today: data.today,
                    upcoming: data.upcoming
                });

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load notification preferences.'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchSettings();
    }, []);

    const handleChange = (name) => {
        setSettings(previous => ({
            ...previous,
            [name]: !previous[name]
        }));

        setMessage('');
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            setError('');
            setMessage('');

            const saved = await notificationService.savePreferences(settings);

            setSettings(saved);

            setMessage('Notification preferences saved successfully.');

            window.dispatchEvent(
                new Event('careertrack-settings-updated')
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to save notification preferences.'
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <section className="dashboard-panel">
                <p>Loading notification preferences...</p>
            </section>
        );
    }

    return (
        <section className="dashboard-panel notification-settings">

            <div className="panel-heading">
                <div>
                    <h4>
                        <Bell size={20} className="me-2" />
                        Notification Preferences
                    </h4>
                    <p>Choose which follow-up reminders you want to see.</p>
                </div>
            </div>

            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            <div className="notification-option">
                <div>
                    <strong>Enable Dashboard Reminders</strong>
                    <small>Show or hide follow-up reminders.</small>
                </div>

                <input
                    type="checkbox"
                    checked={settings.enabled}
                    onChange={() => handleChange('enabled')}
                />
            </div>

            <div className="notification-option">
                <div>
                    <strong>Overdue Reminders</strong>
                    <small>Show follow-ups whose dates have passed.</small>
                </div>

                <input
                    type="checkbox"
                    checked={settings.overdue}
                    onChange={() => handleChange('overdue')}
                    disabled={!settings.enabled}
                />
            </div>

            <div className="notification-option">
                <div>
                    <strong>Due Today</strong>
                    <small>Show follow-ups scheduled for today.</small>
                </div>

                <input
                    type="checkbox"
                    checked={settings.today}
                    onChange={() => handleChange('today')}
                    disabled={!settings.enabled}
                />
            </div>

            <div className="notification-option">
                <div>
                    <strong>Upcoming Reminders</strong>
                    <small>Show follow-ups scheduled within seven days.</small>
                </div>

                <input
                    type="checkbox"
                    checked={settings.upcoming}
                    onChange={() => handleChange('upcoming')}
                    disabled={!settings.enabled}
                />
            </div>

            <div className="mt-3">
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleSave}
                    disabled={saving}
                >
                    <Save size={17} className="me-2" />
                    {saving ? 'Saving...' : 'Save Preferences'}
                </button>
            </div>

            {message && (
                <div className="alert alert-success mt-3 mb-0">
                    {message}
                </div>
            )}

        </section>
    );
};

export default NotificationSettings;
