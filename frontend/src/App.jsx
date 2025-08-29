// import React, { useState } from "react";
// import { User, Lock, LogIn, UserPlus, Shield, LogOut } from "lucide-react";
// import axios from "axios";
// import './App.css';

// const API = "https://turbo-xylophone-v9r576gwxpwfxwgx-5000.app.github.dev";

// function App() {
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const [accessToken, setAccessToken] = useState("");
//   const [refreshToken, setRefreshToken] = useState("");
//   const [message, setMessage] = useState("");
//   const [isLoading, setIsLoading] = useState(false);
//   const [dashboard, setDashboard] = useState(false);

//   const register = async () => {
//     setIsLoading(true);
//     try {
//       await axios.post(`${API}/register`, { username, password });
//       alert("✅ Registered successfully!");
//       setDashboard(true); // go to dashboard after register
//     } catch (err) {
//       alert("❌ " + (err.response?.data?.message || "Registration failed"));
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const login = async () => {
//     setIsLoading(true);
//     try {
//       const res = await axios.post(`${API}/login`, { username, password });
//       setAccessToken(res.data.accessToken);
//       setRefreshToken(res.data.refreshToken);
//       setDashboard(true); // go to dashboard after login
//     } catch (err) {
//       alert("❌ " + (err.response?.data?.message || "Login failed"));
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const getProfile = async () => {
//     setIsLoading(true);
//     try {
//       const res = await axios.get(`${API}/profile`, {
//         headers: { Authorization: `Bearer ${accessToken}` },
//       });
//       console.log(res.data);
//       setMessage(res.data.message);
//     } catch (err) {
//       if (err.response?.status === 403) {
//         try {
//           const res2 = await axios.post(`${API}/refresh`, { refreshToken });
//           setAccessToken(res2.data.accessToken);

//           const res3 = await axios.get(`${API}/profile`, {
//             headers: { Authorization: `Bearer ${res2.data.accessToken}` },
//           });
//           setMessage(res3.data.message);
//         } catch {
//           alert("⚠️ Refresh token expired, please log in again.");
//           logout();
//         }
//       } else {
//         alert("❌ " + (err.response?.data?.error || "Request failed"));
//       }
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const logout = () => {
//     setAccessToken("");
//     setRefreshToken("");
//     setMessage("");
//     setUsername("");
//     setPassword("");
//     setDashboard(false);
//   };

//   return (
//     <div className="app-container">
//       <div className="auth-card">
//         {!dashboard ? (
//           <>
//             <div className="header">
//               <Shield className="header-icon" size={32} />
//               <h1>JWT Authentication</h1>
//               <p>Secure login system demo</p>
//             </div>

//             <div className="form-container">
//               <div className="input-group">
//                 <div className="input-wrapper">
//                   <User className="input-icon" size={20} />
//                   <input
//                     className="auth-input"
//                     placeholder="Username"
//                     value={username}
//                     onChange={(e) => setUsername(e.target.value)}
//                   />
//                 </div>
//               </div>

//               <div className="input-group">
//                 <div className="input-wrapper">
//                   <Lock className="input-icon" size={20} />
//                   <input
//                     className="auth-input"
//                     type="password"
//                     placeholder="Password"
//                     value={password}
//                     onChange={(e) => setPassword(e.target.value)}
//                   />
//                 </div>
//               </div>

//               <div className="button-group">
//                 <button
//                   className="btn btn-primary"
//                   onClick={register}
//                   disabled={isLoading || !username || !password}
//                 >
//                   <UserPlus size={18} />
//                   {isLoading ? "Processing..." : "Register"}
//                 </button>

//                 <button
//                   className="btn btn-secondary"
//                   onClick={login}
//                   disabled={isLoading || !username || !password}
//                 >
//                   <LogIn size={18} />
//                   {isLoading ? "Processing..." : "Login"}
//                 </button>
//               </div>
//             </div>
//           </>
//         ) : (
//           <>
//             <div className="header">
//               <Shield className="header-icon" size={32} />
//               <h1>Dashboard</h1>
//               <p>Welcome, <strong>{username}</strong></p>
//             </div>

//             <div className="form-container">
//               <button
//                 className="btn btn-accent"
//                 onClick={getProfile}
//                 disabled={isLoading}
//               >
//                 <Shield size={18} />
//                 Get Profile
//               </button>

//               {message && (
//                 <div className="message-container">
//                   <div className="message">{message}</div>
//                 </div>
//               )}

//               <button className="btn btn-secondary" onClick={logout}>
//                 <LogOut size={18} />
//                 Logout
//               </button>
//             </div>
//           </>
//         )}
//       </div>

//       {/* keep your CSS styles here */}
//     </div>
//   );
// }

// export default App;










import React, { useState, useEffect } from "react";
import { User, Lock, LogIn, UserPlus, Shield, LogOut } from "lucide-react";
import axiosInstance from "./axiosInstance";
import axios from "axios";
import "./App.css";

const API = "https://turbo-xylophone-v9r576gwxpwfxwgx-5000.app.github.dev"; // backend URL

function App() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [dashboard, setDashboard] = useState(false);

  // Load saved tokens
  useEffect(() => {
    const access = localStorage.getItem("accessToken");
    const refresh = localStorage.getItem("refreshToken");
    const savedUser = localStorage.getItem("username");
    if (access && refresh && savedUser) {
      setDashboard(true);
      setUsername(savedUser);
    }
  }, []);

  const register = async () => {
    setIsLoading(true);
    try {
      await axios.post(`${API}/register`, { username, password });
      alert("✅ Registered successfully!");
      await login(); // auto-login
    } catch (err) {
      alert("❌ " + (err.response?.data?.message || "Registration failed"));
    } finally {
      setIsLoading(false);
    }
  };

  const login = async () => {
    setIsLoading(true);
    try {
      const res = await axios.post(`${API}/login`, { username, password });
      localStorage.setItem("accessToken", res.data.accessToken);
      localStorage.setItem("refreshToken", res.data.refreshToken);
      localStorage.setItem("username", username);
      setDashboard(true);
    } catch (err) {
      alert("❌ " + (err.response?.data?.message || "Login failed"));
    } finally {
      setIsLoading(false);
    }
  };

  const getProfile = async () => {
    try {
      const token = localStorage.getItem("accessToken");
      const res = await axiosInstance.get("/profile", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage(res.data.message);
    } catch (err) {
      alert("❌ " + (err.response?.data?.error || "Request failed"));
    }
  };

  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");
      await axios.post(`${API}/logout`, { refreshToken });
    } catch {}
    localStorage.clear();
    setDashboard(false);
    setUsername("");
    setPassword("");
    setMessage("");
  };

  return (
    <div className="app-container">
      <div className="auth-card">
        {!dashboard ? (
          <>
            <div className="header">
              <Shield className="header-icon" size={32} />
              <h1>JWT Authentication</h1>
              <p>Secure login system demo</p>
            </div>

            <div className="form-container">
              <div className="input-group">
                <div className="input-wrapper">
                  <User className="input-icon" size={20} />
                  <input
                    className="auth-input"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
              </div>

              <div className="input-group">
                <div className="input-wrapper">
                  <Lock className="input-icon" size={20} />
                  <input
                    className="auth-input"
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="button-group">
                <button
                  className="btn btn-primary"
                  onClick={register}
                  disabled={isLoading || !username || !password}
                >
                  <UserPlus size={18} />
                  {isLoading ? "Processing..." : "Register"}
                </button>

                <button
                  className="btn btn-secondary"
                  onClick={login}
                  disabled={isLoading || !username || !password}
                >
                  <LogIn size={18} />
                  {isLoading ? "Processing..." : "Login"}
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="header">
              <Shield className="header-icon" size={32} />
              <h1>Dashboard</h1>
              <p>Welcome, <strong>{username}</strong></p>
            </div>

            <div className="form-container">
              <button className="btn btn-accent" onClick={getProfile} disabled={isLoading}>
                <Shield size={18} />
                Get Profile
              </button>

              {message && (
                <div className="message-container">
                  <div className="message">{message}</div>
                </div>
              )}

              <button className="btn btn-secondary" onClick={logout}>
                <LogOut size={18} />
                Logout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;

