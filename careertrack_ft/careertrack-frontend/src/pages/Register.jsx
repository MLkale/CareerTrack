
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {

    const navigate = useNavigate();
    const { register } = useAuth();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: ''
    });

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setSuccess('');

        if (!formData.name.trim() ||
            !formData.email.trim() ||
            !formData.password) {
            setError('Please fill in all fields.');
            return;
        }

        if (formData.password.length < 8) {
            setError('Password must contain at least 8 characters.');
            return;
        }

        try {
            setLoading(true);

            await register({
                name: formData.name.trim(),
                email: formData.email.trim(),
                password: formData.password
            });

            setSuccess('Account created successfully! Redirecting to login...');

            setTimeout(() => {
                navigate('/login');
            }, 1200);

        } catch (err) {
            const validationErrors =
                err.response?.data?.validationErrors;

            setError(
                validationErrors
                    ? Object.values(validationErrors).join(', ')
                    : err.response?.data?.message ||
                      'Registration failed. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">

                <div className="text-center mb-4">
                    <h2 className="brand-title">CareerTrack</h2>
                    <p className="text-muted">
                        Create your account and manage your career.
                    </p>
                </div>

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="alert alert-success">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="mb-3">
                        <label className="form-label">Full Name</label>
                        <input
                            type="text"
                            name="name"
                            className="form-control"
                            placeholder="Enter your full name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Email Address</label>
                        <input
                            type="email"
                            name="email"
                            className="form-control"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            name="password"
                            className="form-control"
                            placeholder="Create a password"
                            value={formData.password}
                            onChange={handleChange}
                            minLength={8}
                            required
                        />
                        <small className="text-muted">
                            Use at least 8 characters.
                        </small>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary w-100 mt-2"
                        disabled={loading}
                    >
                        {loading ? 'Creating account...' : 'Register'}
                    </button>

                </form>

                <p className="text-center mt-4 mb-0">
                    Already have an account?{' '}
                    <Link to="/login">Login</Link>
                </p>

            </div>
        </div>
    );
};

export default Register;
