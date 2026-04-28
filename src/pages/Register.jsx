import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import "./Register.css"; // Ensure you import the CSS file

function Register() {
    const [form, setForm] = useState({
        username: "",
        email: "",
        password: "",
        phone: "",
        address: "",
    });
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await API.post("/register/", form);
            // Optional: Replace alert with a better UI toast notification later
            alert("Registration successful");
            navigate("/");
        } catch (error) {
            alert("Registration failed");
            console.log(error);
        } finally {
            setIsLoading(false);
        }
    };

return (
    <div className="register-container">
        <div className="register-card">
            <div className="register-header">
                <div className="register-header-text">
                    <h2>Create Account</h2>
                    <p>Start tracking your expenses today.</p>
                </div>
            </div>

            <form onSubmit={handleRegister} className="register-form">
                <div className="register-form-row">
                    <div className="input-group">
                        <label htmlFor="username">Username</label>
                        <input id="username" name="username" type="text"
                            placeholder="Choose a username"
                            value={form.username} onChange={handleChange} required autoComplete="off"/>
                    </div>
                    <div className="input-group">
                        <label htmlFor="email">Email</label>
                        <input id="email" name="email" type="email"
                            placeholder="you@example.com"
                            value={form.email} onChange={handleChange} required autoComplete="off"/>
                    </div>
                </div>

                <div className="register-form-row">
                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <input id="password" name="password" type="password"
                            placeholder="Create a password"
                            value={form.password} onChange={handleChange} required autoComplete="off"/>
                    </div>
                    <div className="input-group">
                        <label htmlFor="phone">Phone</label>
                        <input id="phone" name="phone" type="tel"
                            placeholder="Your phone number"
                            value={form.phone} onChange={handleChange} autoComplete="off" />
                    </div>
                </div>

                <div className="input-group">
                    <label htmlFor="address">Address</label>
                    <textarea id="address" name="address"
                        placeholder="Enter your full address"
                        value={form.address} onChange={handleChange} autoComplete="off"/>
                </div>

                <button type="submit" className="register-button" disabled={isLoading}>
                    {isLoading ? "Creating account..." : "Create Account"}
                </button>
            </form>

            <div className="register-footer">
                <p>Already have an account?{" "}
                    <button type="button" className="link-button"
                        onClick={() => navigate("/")}>
                        Sign in here
                    </button>
                </p>
            </div>
        </div>
    </div>
);
}

export default Register;