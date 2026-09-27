import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Input from '../components/Input';
import { authService } from '../services/apiService';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../utils/supabase';
import toast from 'react-hot-toast';

const Login = ({ embedded = false }) => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password
      });

      if (error) throw error;
      if (!data.session?.access_token) {
        throw new Error('Supabase did not return an active login session.');
      }

      let response;
      try {
        response = await authService.loginWithSupabase(data.session.access_token);
      } catch (exchangeError) {
        await supabase.auth.signOut();
        throw exchangeError;
      }

      if (!response.data || !response.data.data) {
        throw new Error('Invalid response format from server');
      }

      const { token, user } = response.data.data;

      if (!token || !user) {
        throw new Error('Missing token or user data in response');
      }

      login(user, token);
      toast.success('Login successful!');

      // Redirect based on role
      setTimeout(() => {
        navigate(user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard');
      }, 500);
    } catch (error) {
      const errorMessage = 
        error.response?.data?.message || 
        error.message || 
        'Login failed. Please check your credentials and try again.';
      toast.error(errorMessage);
      setErrors({ general: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const form = (
    <div className={embedded ? 'landing-login-panel' : 'bg-white rounded-lg shadow-2xl p-8'}>
      <div className={embedded ? 'landing-login-heading' : 'text-center mb-8'}>
        <div className={embedded ? 'landing-login-mark' : 'inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg'}>
          <span className={embedded ? '' : 'text-2xl font-bold text-white'}>{embedded ? 'RQ' : 'FMS'}</span>
        </div>
        <div>
          <h1 className={embedded ? 'landing-login-title' : 'text-3xl font-bold text-gray-900 mt-4'}>
            {embedded ? 'Welcome back' : 'File Management'}
          </h1>
          <p className={embedded ? 'landing-login-caption' : 'text-gray-600 mt-2'}>
            {embedded ? 'Sign in to your workspace' : 'System'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className={embedded ? 'landing-login-form' : ''}>
        <Input
          label="Email Address"
          type="email"
          name="email"
          placeholder="you@company.com"
          value={formData.email}
          onChange={handleChange}
          required
          error={errors.email}
          className={embedded ? 'landing-field' : ''}
        />

        <Input
          label="Password"
          type="password"
          name="password"
          placeholder="Enter your password"
          value={formData.password}
          onChange={handleChange}
          required
          error={errors.password}
          className={embedded ? 'landing-field' : ''}
        />

        {errors.general && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">{errors.general}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className={embedded ? 'landing-login-submit' : 'w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-2 rounded-lg font-semibold hover:opacity-90 transition disabled:opacity-50 mt-6'}
        >
          {loading ? 'Logging in...' : embedded ? 'Sign in to workspace' : 'Login'}
        </button>
      </form>
      {embedded && <p className="landing-login-footnote">Secure access for your team workspace</p>}
    </div>
  );

  if (embedded) return form;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">{form}</div>
    </div>
  );
};

export default Login;
