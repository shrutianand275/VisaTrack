import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Plane,
  User,
  Mail,
  Lock,
  Phone,
  ArrowRight,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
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

    if (formData.password.length < 8) {
      return toast.error(
        "Password must contain at least 8 characters"
      );
    }

    if (formData.password !== formData.confirmPassword) {
      return toast.error("Passwords do not match");
    }

    try {
      setSubmitting(true);

      const { confirmPassword, ...registrationData } = formData;

      await register(registrationData);

      toast.success("Account created successfully!");
      navigate("/dashboard");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Registration failed"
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

            <h3>Travel without worries.</h3>
            <p>
              Create your account and manage all your important
              travel documents in one place.
            </p>
          </div>
        </div>

        <div className="auth-form-section">
          <div className="auth-form register-form">
            <h1>Create your account</h1>

            <form onSubmit={handleSubmit}>
              <div className="form-group-custom">
                <label>Full Name</label>

                <div className="input-wrapper">
                  <User size={18} />
                  <input
                    type="text"
                    name="fullName"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    maxLength={100}
                    required
                  />
                </div>
              </div>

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
                <label>Phone Number</label>

                <div className="input-wrapper">
                  <Phone size={18} />
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Enter your phone number"
                    value={formData.phone}
                    onChange={handleChange}
                    maxLength={20}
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
                    placeholder="Minimum 8 characters"
                    value={formData.password}
                    onChange={handleChange}
                    minLength={8}
                    required
                  />
                </div>
              </div>

              <div className="form-group-custom">
                <label>Confirm Password</label>

                <div className="input-wrapper">
                  <Lock size={18} />
                  <input
                    type="password"
                    name="confirmPassword"
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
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
                {submitting ? "Creating Account..." : "Create Account"}
                {!submitting && <ArrowRight size={18} />}
              </button>
            </form>

            <div className="auth-switch">
              Already have an account?
              <Link to="/login"> Sign In</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;