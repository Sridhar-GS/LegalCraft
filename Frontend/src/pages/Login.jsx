import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, AlertCircle, ArrowRight, CheckCircle2, Shield, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import logo from "../assets/logo.png";

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [isAdminMode, setIsAdminMode] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Handle Admin Toggle
    const toggleAdminMode = (e) => {
        const isChecked = e.target.checked;
        setIsAdminMode(isChecked);
        if (isChecked) {
            setEmail("admin@legalcraft.com");
            setPassword("legalcraft");
        } else {
            setEmail("");
            setPassword("");
        }
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            await login({ email, password });
            navigate("/");
        } catch (err) {
            setError(err.message || "Login failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex bg-white font-sans">
            {/* Left Side - Brand/Image (Professional Solid Brand Color) */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-brand-900">
                <div className="absolute inset-0 bg-brand-900 opacity-90" /> {/* Solid Primary #1F3A5F */}
                {/* Subtle pattern or image overlay allowed, but kept strict/clean */}
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=2000')] bg-cover bg-center opacity-10 mix-blend-overlay" />

                <div className="relative z-10 w-full h-full flex flex-col justify-between p-12">
                    <div className="flex items-center gap-3">
                        <div className="bg-white/10 p-2 rounded-lg backdrop-blur-sm border border-white/10">
                            <img src={logo} alt="LegalCraft Logo" className="w-8 h-8 object-contain" />
                        </div>
                        <span className="text-2xl font-display font-bold text-white tracking-tight">LegalCraft</span>
                    </div>

                    <div className="space-y-6 max-w-lg">
                        <h1 className="text-4xl font-display font-bold text-white leading-tight">
                            Simplify your legal document analysis workflows.
                        </h1>
                        <p className="text-brand-100 text-lg">
                            Leverage AI to extract key insights, identify risks, and manage your contracts with unprecedented speed and accuracy.
                        </p>

                        <div className="space-y-3 pt-4">
                            {[
                                "Smart Clause Extraction",
                                "Risk Identification",
                                "Instant Summaries"
                            ].map((item, i) => (
                                <div key={i} className="flex items-center gap-3 text-brand-50">
                                    <div className="bg-brand-500/20 p-1 rounded-full">
                                        <CheckCircle2 className="w-4 h-4 text-brand-300" />
                                    </div>
                                    <span>{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="text-brand-200 text-sm">
                        Trusted by legal teams worldwide.
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
                <div className="w-full max-w-md space-y-8">
                    <div className="text-center lg:text-left">
                        <div className="lg:hidden flex justify-center mb-6">
                            <img src={logo} alt="LegalCraft Logo" className="w-12 h-12 object-contain" />
                        </div>
                        <h2 className="text-3xl font-display font-bold text-slate-900 tracking-tight">Welcome back</h2>
                        <p className="mt-2 text-slate-500">
                            Please enter your details to sign in.
                        </p>
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-100 rounded-xl p-4 flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                            <div className="flex-1">
                                <h3 className="text-sm font-medium text-red-800">Authentication Failed</h3>
                                <p className="text-sm text-red-600 mt-1">{error}</p>
                            </div>
                        </div>
                    )}

                    <form className="space-y-5" onSubmit={onSubmit} autoComplete="off">
                        {/* Admin Toggle */}
                        <div className="flex items-center justify-end mb-4">
                            <label className="flex items-center cursor-pointer gap-2 group">
                                <span className="text-sm font-medium text-slate-600 group-hover:text-brand-600 transition-colors">Sign in as Admin</span>
                                <div className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={isAdminMode}
                                        onChange={toggleAdminMode}
                                    />
                                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
                                </div>
                            </label>
                        </div>

                        <div className="space-y-1.5">
                            <label className="block text-sm font-semibold text-slate-700">Email</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                    <Mail className="h-5 w-5" />
                                </div>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="block w-full pl-10 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                                    placeholder="name@company.com"
                                    readOnly={isAdminMode}
                                    autoComplete="off"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <label className="block text-sm font-semibold text-slate-700">Password</label>
                            </div>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                    <Lock className="h-5 w-5" />
                                </div>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="block w-full pl-10 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all pr-10"
                                    placeholder="••••••••"
                                    readOnly={isAdminMode}
                                    autoComplete="new-password"
                                />
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 px-4 rounded-xl shadow-sm shadow-brand-600/20 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                "Signing in..."
                            ) : (
                                <>
                                    {isAdminMode ? <Shield className="w-4 h-4" /> : null}
                                    Sign in {isAdminMode ? "as Admin" : ""} <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="text-center">
                        <p className="text-sm text-slate-500">
                            Don't have an account?{" "}
                            <Link to="/signup" className="font-semibold text-brand-600 hover:text-brand-700 transition-colors">
                                Sign up for free
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
