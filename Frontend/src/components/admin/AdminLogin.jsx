import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Shield, ArrowRight } from 'lucide-react';
import axios from 'axios';
import { AdminAuthContext } from '../../context/AdminAuthContext';

const AdminLogin = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { loginAdminContext } = useContext(AdminAuthContext);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const { data } = await axios.post('/api/admin/auth/login', formData, { withCredentials: true });

            if (data.success) {
                loginAdminContext(data.admin);
                navigate('/admin/dashboard');
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Server error occurred');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0A0F1C] flex items-center justify-center p-4">
            <div className="block absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#3b82f6 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>

            <div className="w-full max-w-md bg-[#111827]/80 backdrop-blur-xl border border-gray-800 rounded-3xl p-8 shadow-2xl relative z-10">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-500/30">
                        <Shield className="w-8 h-8 text-blue-500" />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-2">Admin Portal</h2>
                    <p className="text-gray-400">Sign in to manage your digital ecosystem.</p>
                </div>

                {error && <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-xl text-red-500 text-sm text-center">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300 flex items-center gap-2"><Mail size={16} /> Email Address</label>
                        <input type="email" name="email" value={formData.email} onChange={handleChange} required className="w-full bg-[#1A233A] border border-gray-700 rounded-xl px-4 py-4 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all" placeholder="admin@domain.com" />
                    </div>
                    
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium text-gray-300 flex items-center gap-2"><Lock size={16} /> Password</label>
                            <Link to="/admin/forgot-password" className="text-xs text-blue-400 hover:text-blue-300">Forgot Password?</Link>
                        </div>
                        <input type="password" name="password" value={formData.password} onChange={handleChange} required className="w-full bg-[#1A233A] border border-gray-700 rounded-xl px-4 py-4 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all" placeholder="••••••••" />
                    </div>

                    <button type="submit" disabled={isLoading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 rounded-xl shadow-[0_0_15px_rgba(37,99,235,0.4)] hover:shadow-[0_0_25px_rgba(37,99,235,0.6)] transition-all transform hover:-translate-y-0.5 disabled:opacity-50 flex items-center justify-center gap-2">
                        {isLoading ? 'Authenticating...' : <>Sign In <ArrowRight size={18} /></>}
                    </button>

                    <div className="text-center mt-6">
                        <p className="text-gray-400 text-sm">Need a vendor account? <Link to="/admin/signup" className="text-blue-400 hover:text-blue-300 font-medium">Apply here</Link></p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdminLogin;
