import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import "./Login.css";

function Login() {
    const [form, setForm] = useState({
        username: "",
        password: "",
    });
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const res = await API.post("/login/", form);

            localStorage.setItem("access", res.data.access);
            localStorage.setItem("refresh", res.data.refresh);
            navigate("/dashboard");
        } catch (error) {
            alert("Invalid password or username");
            console.log(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <h2>Welcome Back</h2>
                    <p>Please enter your details to sign in.</p>
                </div>

                <form onSubmit={handleLogin} className="login-form">
                    <div className="input-group">
                        <label htmlFor="username">Username</label>
                        <input id="username" type="text" name="username" placeholder="Enter your username" value={form.username} onChange={handleChange} required autoComplete="off" />
                    </div>

                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <input id="password" type="password" name="password" placeholder="Enter your password" value={form.password} onChange={handleChange} required autoComplete="off" />
                    </div>

                    <button type="submit" className="login-button" disabled={isLoading}>
                        {isLoading ? "Signing in..." : "Sign In"}
                    </button>
                </form>

                <div className="login-footer">
                    <p>Don&apos;t have an account?{" "}
                        <button type="button" className="link-button" onClick={() => navigate("/register")}>Register here</button>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Login;