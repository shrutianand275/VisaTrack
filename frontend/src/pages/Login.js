import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plane, Mail, Lock, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);

      const response = await login(formData);

      toast.success("Welcome back to VisaTrack!");

      if (response.user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Login failed"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-brand">
          <div className="brand-icon">
            <Plane size={25} />
          </div>

          <h2>VisaTrack</h2>
          <p>Track Your Documents. Travel with Confidence.</p>

          <div className="auth-illustration">
            <div className="illustration-circle">
              <Plane size={90} strokeWidth={1.2} />
            </div>

            <h3>Your journey, organized.</h3>
            <p>
              Keep your passports, visas and travel documents
              safe and always within reach.
            </p>
          </div>
        </div>

        <div className="auth-form-section">
          <div className="auth-form">
            <span className="auth-subtitle">WELCOME BACK</span>
            <h1>Sign in to your account</h1>

            <p className="form-description">
              Enter your details to continue your journey.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="form-group-custom">
                <label>Email Address</label>

                <div className="input-wrapper">
                  <Mail size={18} />
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group-custom">
                <label>Password</label>

                <div className="input-wrapper">
                  <Lock size={18} />
                  <input
                    type="password"
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={submitting}
              >
                {submitting ? "Signing in..." : "Sign In"}
                {!submitting && <ArrowRight size={18} />}
              </button>
            </form>

            <div className="auth-switch">
              Don't have an account?
              <Link to="/register"> Create Account</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;