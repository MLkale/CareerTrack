
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Plus,
    Pencil,
    Trash2,
    BriefcaseBusiness,
    Search,
    ArrowLeft
} from 'lucide-react';

import applicationService from '../services/applicationService';

const STATUSES = [
    'APPLIED',
    'ASSESSMENT',
    'INTERVIEW_SCHEDULED',
    'INTERVIEW_CLEARED',
    'OFFER_RECEIVED',
    'REJECTED',
    'JOINED'
];

const emptyForm = {
    companyName: '',
    jobRole: '',
    location: '',
    salary: '',
    jobLink: '',
    appliedDate: new Date().toISOString().split('T')[0],
    followUpDate: '',
    status: 'APPLIED'
};

const Applications = () => {

    const [applications, setApplications] = useState([]);
    const [formData, setFormData] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [filterStatus, setFilterStatus] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterLocation, setFilterLocation] = useState('ALL');
    const [sortOrder, setSortOrder] = useState('NEWEST');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const fetchApplications = async () => {
        try {
            setLoading(true);
            setError('');

            const data = filterStatus === 'ALL'
                ? await applicationService.getAll()
                : await applicationService.getByStatus(filterStatus);

            setApplications(data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load applications.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplications();
    }, [filterStatus]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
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

        if (formData.followUpDate &&
            formData.followUpDate < formData.appliedDate) {
            setError('Follow-up date cannot be before applied date.');
            return;
        }

        const payload = {
            ...formData,
            salary: formData.salary === ''
                ? null
                : Number(formData.salary),
            followUpDate: formData.followUpDate || null
        };

        try {
            setSaving(true);

            if (editingId) {
                await applicationService.update(editingId, payload);
                setMessage('Application updated successfully.');
            } else {
                await applicationService.create(payload);
                setMessage('Application added successfully.');
            }

            resetForm();
            await fetchApplications();

        } catch (err) {
            const validationErrors =
                err.response?.data?.validationErrors;

            setError(
                validationErrors
                    ? Object.values(validationErrors).join(', ')
                    : err.response?.data?.message ||
                      'Unable to save application.'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (application) => {
        setFormData({
            companyName: application.companyName || '',
            jobRole: application.jobRole || '',
            location: application.location || '',
            salary: application.salary ?? '',
            jobLink: application.jobLink || '',
            appliedDate: application.appliedDate || '',
            followUpDate: application.followUpDate || '',
            status: application.status || 'APPLIED'
        });

        setEditingId(application.applicationId);
        setError('');
        setMessage('');

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this application?'
        );

        if (!confirmed) return;

        try {
            setError('');
            setMessage('');

            await applicationService.remove(id);
            setMessage('Application deleted successfully.');

            await fetchApplications();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to delete application.'
            );
        }
    };

    const filteredApplications = applications
    .filter(application => {
        const search = searchTerm.toLowerCase().trim();

        const matchesSearch =
            application.companyName?.toLowerCase().includes(search) ||
            application.jobRole?.toLowerCase().includes(search) ||
            application.location?.toLowerCase().includes(search);

        const matchesLocation =
            filterLocation === 'ALL' ||
            application.location === filterLocation;

        return matchesSearch && matchesLocation;
    })
    .sort((a, b) => {
        const dateA = new Date(a.appliedDate).getTime();
        const dateB = new Date(b.appliedDate).getTime();

        return sortOrder === 'NEWEST'
            ? dateB - dateA
            : dateA - dateB;
    });

const availableLocations = [
    ...new Set(
        applications
            .map(application => application.location)
            .filter(location => location?.trim())
    )
].sort((a, b) => a.localeCompare(b));

const clearFilters = () => {
    setSearchTerm('');
    setFilterStatus('ALL');
    setFilterLocation('ALL');
    setSortOrder('NEWEST');
};

    const formatStatus = (status) => {
        return status.replaceAll('_', ' ');
    };

    return (
        <div className="management-page">

            <header className="management-header">
                <div>
                    <Link to="/dashboard" className="back-link">
                        <ArrowLeft size={17} /> Dashboard
                    </Link>

                    <h2>Job Applications</h2>
                    <p>Manage and track your job applications.</p>
                </div>

                <div className="application-total">
                    <BriefcaseBusiness size={20} />
                    {filteredApplications.length} Matching Applications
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
                    {editingId ? 'Update Application' : 'Add New Application'}
                </h4>

                <form onSubmit={handleSubmit}>
                    <div className="application-form-grid">

                        <div>
                            <label className="form-label">Company Name *</label>
                            <input
                                className="form-control"
                                name="companyName"
                                value={formData.companyName}
                                onChange={handleChange}
                                maxLength={150}
                                required
                            />
                        </div>

                        <div>
                            <label className="form-label">Job Role *</label>
                            <input
                                className="form-control"
                                name="jobRole"
                                value={formData.jobRole}
                                onChange={handleChange}
                                maxLength={150}
                                required
                            />
                        </div>

                        <div>
                            <label className="form-label">Location</label>
                            <input
                                className="form-control"
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                maxLength={150}
                            />
                        </div>

                        <div>
                            <label className="form-label">Salary</label>
                            <input
                                className="form-control"
                                type="number"
                                name="salary"
                                min="0"
                                step="0.01"
                                value={formData.salary}
                                onChange={handleChange}
                            />
                        </div>

                        <div>
                            <label className="form-label">Applied Date *</label>
                            <input
                                className="form-control"
                                type="date"
                                name="appliedDate"
                                value={formData.appliedDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div>
                            <label className="form-label">Follow-up Date</label>
                            <input
                                className="form-control"
                                type="date"
                                name="followUpDate"
                                value={formData.followUpDate}
                                onChange={handleChange}
                            />
                        </div>

                        <div>
                            <label className="form-label">Application Status *</label>
                            <select
                                className="form-select"
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                required
                            >
                                {STATUSES.map(status => (
                                    <option key={status} value={status}>
                                        {formatStatus(status)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="form-label">Job Link</label>
                            <input
                                className="form-control"
                                type="url"
                                name="jobLink"
                                placeholder="https://example.com/job"
                                value={formData.jobLink}
                                onChange={handleChange}
                            />
                        </div>

                    </div>

                    <div className="form-actions">
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={saving}
                        >
                            <Plus size={17} />
                            {saving
                                ? 'Saving...'
                                : editingId
                                    ? 'Update Application'
                                    : 'Add Application'}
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
                        <h4>My Applications</h4>
                        <p>All your job application records</p>
                    </div>

                    <div className="list-filters">

    {/* Search */}
    <div className="search-input">
        <Search size={17} />
        <input
            type="text"
            placeholder="Search company, role or location"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
        />
    </div>

    {/* Status Filter */}
    <select
        className="form-select"
        value={filterStatus}
        onChange={e => setFilterStatus(e.target.value)}
    >
        <option value="ALL">All Statuses</option>

        {STATUSES.map(status => (
            <option key={status} value={status}>
                {formatStatus(status)}
            </option>
        ))}
    </select>

    {/* Location Filter */}
    <select
        className="form-select"
        value={filterLocation}
        onChange={e => setFilterLocation(e.target.value)}
    >
        <option value="ALL">All Locations</option>

        {availableLocations.map(location => (
            <option key={location} value={location}>
                {location}
            </option>
        ))}
    </select>

    {/* Sorting */}
    <select
        className="form-select"
        value={sortOrder}
        onChange={e => setSortOrder(e.target.value)}
    >
        <option value="NEWEST">Newest First</option>
        <option value="OLDEST">Oldest First</option>
    </select>

    {/* Clear Filters */}
    <button
        type="button"
        className="btn btn-outline-secondary"
        onClick={clearFilters}
    >
        Clear Filters
    </button>

</div>
                </div>

                {loading ? (
                    <p className="text-center py-4">Loading applications...</p>
                ) : filteredApplications.length === 0 ? (
                    <div className="empty-state">
                        <BriefcaseBusiness size={35} />
                        <p>No applications found.</p>
                        <span>Add a job application to get started.</span>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="table align-middle application-table">
                            <thead>
                                <tr>
                                    <th>Company</th>
                                    <th>Job Role</th>
                                    <th>Applied Date</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredApplications.map(application => (
                                    <tr key={application.applicationId}>
                                        <td>
                                            <strong>{application.companyName}</strong>
                                            <small className="d-block text-muted">
                                                {application.location || 'Location not specified'}
                                            </small>
                                        </td>

                                        <td>{application.jobRole}</td>

                                        <td>{application.appliedDate}</td>

                                        <td>
                                            <span className="application-status">
                                                {formatStatus(application.status)}
                                            </span>
                                        </td>

                                        <td>
                                            <button
                                                className="btn btn-sm btn-outline-primary me-2"
                                                title="Edit"
                                                onClick={() => handleEdit(application)}
                                            >
                                                <Pencil size={15} />
                                            </button>

                                            <button
                                                className="btn btn-sm btn-outline-danger"
                                                title="Delete"
                                                onClick={() => handleDelete(
                                                    application.applicationId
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

export default Applications;
