
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    CalendarDays,
    Pencil,
    Trash2,
    ArrowLeft,
    Plus,
    Clock
} from 'lucide-react';

import interviewService from '../services/interviewService';
import applicationService from '../services/applicationService';

const INTERVIEW_TYPES = [
    'TELEPHONIC',
    'VIDEO',
    'TECHNICAL',
    'HR',
    'FACE_TO_FACE'
];

const emptyForm = {
    applicationId: '',
    interviewDate: '',
    interviewType: 'TECHNICAL',
    notes: ''
};

const Interviews = () => {

    const [interviews, setInterviews] = useState([]);
    const [applications, setApplications] = useState([]);
    const [formData, setFormData] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');

            const [interviewData, applicationData] =
                await Promise.all([
                    interviewService.getAll(),
                    applicationService.getAll()
                ]);

            setInterviews(interviewData);
            setApplications(applicationData);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load interview information.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (e) => {
        setFormData(previous => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    };

    const resetForm = () => {
        setFormData(emptyForm);
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setMessage('');

        if (!formData.applicationId) {
            setError('Please select a job application.');
            return;
        }

        if (!formData.interviewDate) {
            setError('Please select an interview date and time.');
            return;
        }

        const payload = {
            applicationId: Number(formData.applicationId),
            interviewDate: formData.interviewDate,
            interviewType: formData.interviewType,
            notes: formData.notes.trim()
        };

        try {
            setSaving(true);

            if (editingId) {
                await interviewService.update(editingId, payload);
                setMessage('Interview updated successfully.');
            } else {
                await interviewService.create(payload);
                setMessage('Interview scheduled successfully.');
            }

            resetForm();
            await fetchData();

        } catch (err) {
            const validationErrors =
                err.response?.data?.validationErrors;

            setError(
                validationErrors
                    ? Object.values(validationErrors).join(', ')
                    : err.response?.data?.message ||
                      'Unable to save interview.'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (interview) => {
        setFormData({
            applicationId: String(interview.applicationId),
            interviewDate: interview.interviewDate?.slice(0, 16) || '',
            interviewType: interview.interviewType,
            notes: interview.notes || ''
        });

        setEditingId(interview.interviewId);
        setError('');
        setMessage('');

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this interview?')) {
            return;
        }

        try {
            setError('');
            setMessage('');

            await interviewService.remove(id);
            setMessage('Interview deleted successfully.');

            await fetchData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to delete interview.'
            );
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short'
        });
    };

    const sortedInterviews = [...interviews].sort(
        (a, b) => new Date(a.interviewDate) - new Date(b.interviewDate)
    );

    return (
        <div className="management-page">

            <header className="management-header">
                <div>
                    <Link to="/dashboard" className="back-link">
                        <ArrowLeft size={17} /> Dashboard
                    </Link>

                    <h2>Interview Management</h2>
                    <p>Schedule and manage your upcoming interviews.</p>
                </div>

                <div className="application-total">
                    <CalendarDays size={20} />
                    {interviews.length} Interviews
                </div>
            </header>

            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            {message && (
                <div className="alert alert-success">{message}</div>
            )}

            <section className="management-form-card">
                <h4>
                    {editingId ? 'Update Interview' : 'Schedule New Interview'}
                </h4>

                {applications.length === 0 && !loading && (
                    <div className="alert alert-info">
                        Add a job application before scheduling an interview.
                        <Link to="/applications" className="ms-2">
                            Add Application
                        </Link>
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="application-form-grid">

                        <div>
                            <label className="form-label">
                                Select Job Application *
                            </label>

                            <select
                                className="form-select"
                                name="applicationId"
                                value={formData.applicationId}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Choose company and role</option>

                                {applications.map(application => (
                                    <option
                                        key={application.applicationId}
                                        value={application.applicationId}
                                    >
                                        {application.companyName} - {application.jobRole}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="form-label">
                                Interview Date & Time *
                            </label>

                            <input
                                type="datetime-local"
                                className="form-control"
                                name="interviewDate"
                                value={formData.interviewDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div>
                            <label className="form-label">
                                Interview Type *
                            </label>

                            <select
                                className="form-select"
                                name="interviewType"
                                value={formData.interviewType}
                                onChange={handleChange}
                                required
                            >
                                {INTERVIEW_TYPES.map(type => (
                                    <option key={type} value={type}>
                                        {type.replaceAll('_', ' ')}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="form-label">
                                Interview Notes
                            </label>

                            <textarea
                                className="form-control"
                                name="notes"
                                rows="3"
                                maxLength="2000"
                                placeholder="Topics to prepare, interviewer details, meeting link..."
                                value={formData.notes}
                                onChange={handleChange}
                            />
                        </div>

                    </div>

                    <div className="form-actions">
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={saving || applications.length === 0}
                        >
                            <Plus size={17} />
                            {saving
                                ? 'Saving...'
                                : editingId
                                    ? 'Update Interview'
                                    : 'Schedule Interview'}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={resetForm}
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </section>

            <section className="management-list-card">

                <div className="list-toolbar">
                    <div>
                        <h4>My Interviews</h4>
                        <p>Your scheduled interview records</p>
                    </div>
                </div>

                {loading ? (
                    <p className="text-center py-4">
                        Loading interviews...
                    </p>
                ) : sortedInterviews.length === 0 ? (
                    <div className="empty-state">
                        <CalendarDays size={35} />
                        <p>No interviews scheduled.</p>
                        <span>Schedule your first interview above.</span>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="table align-middle application-table">
                            <thead>
                                <tr>
                                    <th>Company</th>
                                    <th>Job Role</th>
                                    <th>Date & Time</th>
                                    <th>Interview Type</th>
                                    <th>Notes</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {sortedInterviews.map(interview => (
                                    <tr key={interview.interviewId}>
                                        <td>
                                            <strong>{interview.companyName}</strong>
                                        </td>

                                        <td>{interview.jobRole}</td>

                                        <td>
                                            <span className="d-flex align-items-center gap-2">
                                                <Clock size={15} />
                                                {formatDate(interview.interviewDate)}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="application-status">
                                                {interview.interviewType?.replaceAll('_', ' ')}
                                            </span>
                                        </td>

                                        <td>
                                            <span title={interview.notes || ''}>
                                                {interview.notes
                                                    ? interview.notes.slice(0, 45) +
                                                      (interview.notes.length > 45 ? '...' : '')
                                                    : '-'}
                                            </span>
                                        </td>

                                        <td>
                                            <button
                                                className="btn btn-sm btn-outline-primary me-2"
                                                title="Edit"
                                                onClick={() => handleEdit(interview)}
                                            >
                                                <Pencil size={15} />
                                            </button>

                                            <button
                                                className="btn btn-sm btn-outline-danger"
                                                title="Delete"
                                                onClick={() => handleDelete(
                                                    interview.interviewId
                                                )}
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

            </section>
        </div>
    );
};

export default Interviews;
