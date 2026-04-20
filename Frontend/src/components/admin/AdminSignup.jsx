import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, CheckCircle, Shield } from 'lucide-react';
import axios from 'axios';

const AdminSignup = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const roles = [
        { id: 'homestay', label: 'Homestay Admin', icon: '🏡', color: 'bg-blue-500/10 border-blue-500/30 hover:border-blue-500', selectedColor: 'ring-blue-500 bg-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.5)]' },
        { id: 'food', label: 'Food Admin', icon: '🍜', color: 'bg-orange-500/10 border-orange-500/30 hover:border-orange-500', selectedColor: 'ring-orange-500 bg-orange-500/20 shadow-[0_0_15px_rgba(249,115,22,0.5)]' },
        { id: 'shop', label: 'Shop Admin', icon: '🛍️', color: 'bg-green-500/10 border-green-500/30 hover:border-green-500', selectedColor: 'ring-green-500 bg-green-500/20 shadow-[0_0_15px_rgba(34,197,94,0.5)]' },
        { id: 'event', label: 'Event Host Admin', icon: '🎉', color: 'bg-purple-500/10 border-purple-500/30 hover:border-purple-500', selectedColor: 'ring-purple-500 bg-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.5)]' }
    ];

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRoleSelect = (roleId) => {
        setFormData({ ...formData, role: roleId });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (formData.password !== formData.confirmPassword) {
            return setError('Passwords do not match');
        }
        if (!formData.role) {
            return setError('Please select a role to continue');
        }

        setIsLoading(true);
        try {
            const { data } = await axios.post('/api/admin/auth/register', {
                name: formData.name,
                email: formData.email,
                password: formData.password,
                role: formData.role
            }, { withCredentials: true });

            if (data.success) {
                setSuccess(data.message);
                setTimeout(() => navigate('/admin/login'), 2500);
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
            <div className="w-full max-w-2xl bg-[#111827] border border-gray-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-green-500 border-none"></div>

                <div className="text-center mb-8">
                    <Shield className="w-12 h-12 text-blue-500 mx-auto mb-4" />
                    <h2 className="text-3xl font-bold text-white mb-2">Admin Portal Signup</h2>
                    <p className="text-gray-400">Join as a platform partner and manage your domain</p>
                </div>

                {error && <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-xl text-red-500 text-sm text-center">{error}</div>}
                {success && <div className="mb-6 p-4 bg-green-500/10 border border-green-500/50 rounded-xl text-green-500 text-sm text-center">
                    <CheckCircle className="inline w-5 h-5 mr-2" />
                    {success}
                </div>}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 flex items-center gap-2"><User size={16} /> Full Name</label>
                            <input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full bg-[#1A233A] border border-gray-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all" placeholder="John Doe" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 flex items-center gap-2"><Mail size={16} /> Email Address</label>
                            <input type="email" name="email" value={formData.email} onChange={handleChange} required className="w-full bg-[#1A233A] border border-gray-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all" placeholder="admin@domain.com" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 flex items-center gap-2"><Lock size={16} /> Password</label>
                            <input type="password" name="password" value={formData.password} onChange={handleChange} required className="w-full bg-[#1A233A] border border-gray-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all" placeholder="••••••••" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 flex items-center gap-2"><Lock size={16} /> Confirm</label>
                            <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required className="w-full bg-[#1A233A] border border-gray-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all" placeholder="••••••••" />
                        </div>
                    </div>

                    <div className="pt-4">
                        <label className="text-sm font-medium text-gray-300 block mb-4">Select Domain Role <span className="text-red-500">*</span></label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {roles.map(r => (
                                <div key={r.id} onClick={() => handleRoleSelect(r.id)} className={`cursor-pointer border rounded-2xl p-4 flex flex-col items-center justify-center gap-2 transition-all duration-300 transform hover:-translate-y-1 ${r.color} ${formData.role === r.id ? `ring-2 ${r.selectedColor}` : ''}`}>
                                    <span className="text-3xl">{r.icon}</span>
                                    <span className="text-sm font-medium text-white text-center">{r.label}</span>
                                </div>
                            ))}
                        </div>
                        <p className="text-xs text-gray-500 text-center mt-4">⚠️ You can operate only within your selected service domain. This cannot be changed later.</p>
                    </div>

                    <button type="submit" disabled={isLoading} className="w-full mt-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold py-4 rounded-xl shadow-lg transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed">
                        {isLoading ? 'Submitting Application...' : 'Apply for Admin Role'}
                    </button>
                    
                    <div className="text-center mt-6">
                        <p className="text-gray-400 text-sm">Already an admin? <Link to="/admin/login" className="text-blue-400 hover:text-blue-300 font-medium">Sign in here</Link></p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdminSignup;
