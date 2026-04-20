import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Mail, Lock, Shield, ArrowRight, KeyRound } from 'lucide-react';

const AdminForgotPassword = () => {
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const navigate = useNavigate();

    const handleSendOtp = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setIsLoading(true);

        try {
            const { data } = await axios.post('/api/admin/auth/send-reset-otp', { email });
            if (data.success) {
                setSuccess(data.message);
                setStep(2);
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send OTP server error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (newPassword !== confirmPassword) {
            return setError('Passwords do not match');
        }

        setIsLoading(true);
        try {
            const { data } = await axios.post('/api/admin/auth/reset-password', { email, otp, newPassword });
            if (data.success) {
                setSuccess('Password updated successfully! Redirecting...');
                setTimeout(() => navigate('/admin/login'), 2000);
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to reset password server error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0A0F1C] flex items-center justify-center p-4">
            <div className="block absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#3b82f6 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>

            <div className="w-full max-w-md bg-[#111827]/80 backdrop-blur-xl border border-gray-800 rounded-3xl p-8 shadow-2xl relative z-10 hidden-scrollbar">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-500/30">
                        <KeyRound className="w-8 h-8 text-blue-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">Reset Password</h2>
                    <p className="text-gray-400">Recover access to your Admin Portal.</p>
                </div>

                {error && <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-xl text-red-500 text-sm text-center">{error}</div>}
                {success && <div className="mb-6 p-4 bg-green-500/10 border border-green-500/50 rounded-xl text-green-500 text-sm text-center">{success}</div>}

                {step === 1 ? (
                    <form onSubmit={handleSendOtp} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 flex items-center gap-2"><Mail size={16} /> Registered Email</label>
                            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full bg-[#1A233A] border border-gray-700 rounded-xl px-4 py-4 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all" placeholder="admin@domain.com" />
                        </div>

                        <button type="submit" disabled={isLoading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 rounded-xl shadow-[0_0_15px_rgba(37,99,235,0.4)] hover:shadow-[0_0_25px_rgba(37,99,235,0.6)] transition-all transform hover:-translate-y-0.5 disabled:opacity-50 flex items-center justify-center gap-2">
                            {isLoading ? 'Sending...' : <>Send Verification OTP <ArrowRight size={18} /></>}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleResetPassword} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 flex items-center gap-2"><Shield size={16} /> 6-Digit OTP</label>
                            <input type="text" value={otp} onChange={e => setOtp(e.target.value)} required className="w-full bg-[#1A233A] border border-gray-700 rounded-xl px-4 py-4 text-white font-mono tracking-[0.5em] text-center focus:ring-2 focus:ring-blue-500 outline-none transition-all" placeholder="------" maxLength={6} />
                        </div>
                        
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 flex items-center gap-2"><Lock size={16} /> New Password</label>
                            <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required className="w-full bg-[#1A233A] border border-gray-700 rounded-xl px-4 py-4 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all" placeholder="••••••••" />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 flex items-center gap-2"><Lock size={16} /> Confirm Password</label>
                            <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required className="w-full bg-[#1A233A] border border-gray-700 rounded-xl px-4 py-4 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all" placeholder="••••••••" />
                        </div>

                        <button type="submit" disabled={isLoading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-4 rounded-xl shadow-[0_0_15px_rgba(5,150,105,0.4)] hover:shadow-[0_0_25px_rgba(5,150,105,0.6)] transition-all transform hover:-translate-y-0.5 disabled:opacity-50 flex items-center justify-center gap-2">
                            {isLoading ? 'Resetting...' : <>Reset Password <ArrowRight size={18} /></>}
                        </button>
                    </form>
                )}

                <div className="text-center mt-6">
                    <Link to="/admin/login" className="text-gray-400 hover:text-white text-sm transition-colors">Return to Login</Link>
                </div>
            </div>
        </div>
    );
};

export default AdminForgotPassword;
