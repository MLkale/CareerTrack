
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    FileText,
    Upload,
    Download,
    Trash2,
    ArrowLeft,
    FileCheck
} from 'lucide-react';

import resumeService from '../services/resumeService';

const Resumes = () => {

    const [resumes, setResumes] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const fetchResumes = async () => {
        try {
            setLoading(true);
            setError('');

            const data = await resumeService.getAll();
            setResumes(data);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load resumes.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchResumes();
    }, []);

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];

        setSelectedFile(null);
        setError('');
        setMessage('');

        if (!file) return;

        if (file.type !== 'application/pdf' &&
            !file.name.toLowerCase().endsWith('.pdf')) {
            setError('Only PDF files are allowed.');
            e.target.value = '';
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setError('File size must not exceed 10 MB.');
            e.target.value = '';
            return;
        }

        setSelectedFile(file);
    };

    const handleUpload = async (e) => {
        e.preventDefault();

        if (!selectedFile) {
            setError('Please select a PDF file.');
            return;
        }

        try {
            setUploading(true);
            setError('');
            setMessage('');

            await resumeService.upload(selectedFile);

            setSelectedFile(null);
            e.target.reset();

            setMessage('Resume uploaded successfully.');

            await fetchResumes();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Resume upload failed.'
            );
        } finally {
            setUploading(false);
        }
    };

    const handleDownload = async (resume) => {
        try {
            setError('');

            const blob = await resumeService.download(resume.resumeId);

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');

            link.href = url;
            link.download = resume.fileName || 'resume.pdf';

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(url);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to download resume.'
            );
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this resume?')) {
            return;
        }

        try {
            setError('');
            setMessage('');

            await resumeService.remove(id);

            setMessage('Resume deleted successfully.');

            await fetchResumes();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to delete resume.'
            );
        }
    };

    const formatDate = (date) => {
        return date
            ? new Date(date).toLocaleDateString('en-IN')
            : '-';
    };

    return (
        <div className="management-page">

            <header className="management-header">
                <div>
                    <Link to="/dashboard" className="back-link">
                        <ArrowLeft size={17} /> Dashboard
                    </Link>

                    <h2>Resume Management</h2>
                    <p>Upload and manage your professional resumes.</p>
                </div>

                <div className="application-total">
                    <FileText size={20} />
                    {resumes.length} Resumes
                </div>
            </header>

            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            {message && (
                <div className="alert alert-success">{message}</div>
            )}

            <section className="management-form-card">
                <h4>Upload New Resume</h4>

                <form onSubmit={handleUpload}>

                    <div className="resume-upload-area">
                        <Upload size={38} />

                        <h5>Select Your Resume</h5>

                        <p>
                            Upload a PDF file (maximum size: 10 MB).
                        </p>

                        <input
                            type="file"
                            className="form-control"
                            accept=".pdf,application/pdf"
                            onChange={handleFileChange}
                        />

                        {selectedFile && (
                            <div className="selected-file">
                                <FileCheck size={18} />
                                <span>{selectedFile.name}</span>
                            </div>
                        )}
                    </div>

                    <div className="form-actions">
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={uploading || !selectedFile}
                        >
                            <Upload size={17} />
                            {uploading ? 'Uploading...' : 'Upload Resume'}
                        </button>
                    </div>

                </form>
            </section>

            <section className="management-list-card">

                <div className="list-toolbar">
                    <div>
                        <h4>My Resumes</h4>
                        <p>Your uploaded PDF documents</p>
                    </div>
                </div>

                {loading ? (
                    <p className="text-center py-4">Loading resumes...</p>
                ) : resumes.length === 0 ? (
                    <div className="empty-state">
                        <FileText size={35} />
                        <p>No resumes uploaded yet.</p>
                        <span>Upload your first PDF resume above.</span>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="table align-middle application-table">

                            <thead>
                                <tr>
                                    <th>Resume</th>
                                    <th>Uploaded Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {resumes.map(resume => (
                                    <tr key={resume.resumeId}>
                                        <td>
                                            <div className="resume-file-name">
                                                <FileText size={20} />
                                                <strong>{resume.fileName}</strong>
                                            </div>
                                        </td>

                                        <td>{formatDate(resume.uploadedAt)}</td>

                                        <td>
                                            <button
                                                className="btn btn-sm btn-outline-primary me-2"
                                                title="Download"
                                                onClick={() => handleDownload(resume)}
                                            >
                                                <Download size={15} />
                                            </button>

                                            <button
                                                className="btn btn-sm btn-outline-danger"
                                                title="Delete"
                                                onClick={() => handleDelete(resume.resumeId)}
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

export default Resumes;
