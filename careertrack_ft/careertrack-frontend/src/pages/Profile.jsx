
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
    UserRound,
    ArrowLeft,
    Save,
    Link as LinkIcon,
    Code2,
    Phone,
    GraduationCap,
    BriefcaseBusiness
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import profileService from '../services/profileService';

const emptyProfile = {
    phone: '',
    skills: '',
    experience: '',
    education: '',
    linkedin: '',
    github: ''
};

const Profile = () => {

    const { user } = useAuth();

    const [formData, setFormData] = useState(emptyProfile);
    const [profileExists, setProfileExists] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await profileService.getProfile();

                setFormData({
                    phone: data.phone || '',
                    skills: data.skills || '',
                    experience: data.experience || '',
                    education: data.education || '',
                    linkedin: data.linkedin || '',
                    github: data.github || ''
                });

                setProfileExists(true);

            } catch (err) {
                if (err.response?.status === 404) {
                    setProfileExists(false);
                } else {
                    setError(
                        err.response?.data?.message ||
                        'Unable to load profile.'
                    );
                }
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleChange = (e) => {
        setFormData(previous => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setMessage('');

        try {
            setSaving(true);

            if (profileExists) {
                await profileService.updateProfile(formData);
                setMessage('Profile updated successfully.');
            } else {
                await profileService.createProfile(formData);
                setProfileExists(true);
                setMessage('Profile created successfully.');
            }

        } catch (err) {
            const validationErrors =
                err.response?.data?.validationErrors;

            setError(
                validationErrors
                    ? Object.values(validationErrors).join(', ')
                    : err.response?.data?.message ||
                      'Unable to save profile.'
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="management-page">
                <p className="text-center">Loading profile...</p>
            </div>
        );
    }

    return (
        <div className="management-page">

            <header className="management-header">
                <div>
                    <Link to="/dashboard" className="back-link">
                        <ArrowLeft size={17} /> Dashboard
                    </Link>

                    <h2>My Profile</h2>
                    <p>Manage your personal and professional information.</p>
                </div>

                <div className="application-total">
                    <UserRound size={20} />
                    Profile
                </div>
            </header>

            {error && (
                <div className="alert alert-danger">{error}</div>
            )}

            {message && (
                <div className="alert alert-success">{message}</div>
            )}

            <section className="profile-card">

                <div className="profile-heading">
                    <div className="profile-avatar">
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>

                    <div>
                        <h4>{user?.name || 'CareerTrack User'}</h4>
                        <p>{user?.email || ''}</p>
                    </div>
                </div>

                <hr />

                <form onSubmit={handleSubmit}>

                    <h5 className="profile-section-title">
                        Personal Information
                    </h5>

                    <div className="profile-form-grid">

                        <div>
                            <label className="form-label">
                                Full Name
                            </label>
                            <input
                                className="form-control"
                                value={user?.name || ''}
                                disabled
                            />
                        </div>

                        <div>
                            <label className="form-label">
                                Email Address
                            </label>
                            <input
                                className="form-control"
                                value={user?.email || ''}
                                disabled
                            />
                        </div>

                        <div>
                            <label className="form-label">
                                <Phone size={15} className="me-1" />
                                Phone Number
                            </label>
                            <input
                                className="form-control"
                                type="tel"
                                name="phone"
                                placeholder="Enter phone number"
                                value={formData.phone}
                                onChange={handleChange}
                            />
                        </div>

                        <div>
                            <label className="form-label">
                                <GraduationCap size={15} className="me-1" />
                                Education
                            </label>
                            <textarea
                                className="form-control"
                                name="education"
                                rows="3"
                                placeholder="Enter your education details"
                                value={formData.education}
                                onChange={handleChange}
                            />
                        </div>

                    </div>

                    <h5 className="profile-section-title">
                        Professional Information
                    </h5>

                    <div className="profile-form-grid">

                        <div>
                            <label className="form-label">
                                Skills
                            </label>
                            <textarea
                                className="form-control"
                                name="skills"
                                rows="3"
                                placeholder="Java, Spring Boot, React, MySQL..."
                                value={formData.skills}
                                onChange={handleChange}
                            />
                        </div>

                        <div>
                            <label className="form-label">
                                <BriefcaseBusiness size={15} className="me-1" />
                                Experience
                            </label>
                            <textarea
                                className="form-control"
                                name="experience"
                                rows="3"
                                placeholder="Describe your work experience"
                                value={formData.experience}
                                onChange={handleChange}
                            />
                        </div>

                    </div>

                    <h5 className="profile-section-title">
                        Professional Links
                    </h5>

                    <div className="profile-form-grid">

                        <div>
                            <label className="form-label">
                                <LinkIcon size={15} className="me-1" />
                                LinkedIn URL
                            </label>
                            <input
                                className="form-control"
                                type="url"
                                name="linkedin"
                                placeholder="https://www.linkedin.com/in/..."
                                value={formData.linkedin}
                                onChange={handleChange}
                            />
                        </div>

                        <div>
                            <label className="form-label">
                                <Code2 size={15} className="me-1" />
                                GitHub URL
                            </label>
                            <input
                                className="form-control"
                                type="url"
                                name="github"
                                placeholder="https://github.com/..."
                                value={formData.github}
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
                            <Save size={17} />
                            {saving ? 'Saving...' : 'Save Profile'}
                        </button>
                    </div>

                </form>
            </section>
        </div>
    );
};

export default Profile;
