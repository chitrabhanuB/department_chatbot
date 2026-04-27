import { useState } from "react";
import axios from "axios";

function Login({ setUser }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const loginUser = async () => {
    try {
      const res = await axios.post("http://localhost:5000/login", {
        username: username.trim(),
        password: password.trim()
      });

      console.log(res.data);

      if (res.data.success) {
        setUser(res.data);
      } else {
        alert("Invalid login");
      }
    } catch (err) {
      alert("Server error");
      console.log(err);
    }
  };

  return (
    <div className="container">
      <div className="box">
        <h1>🎓 BMSIT AI Chatbot</h1>

        <input
          placeholder="Username"
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button onClick={loginUser}>Login</button>

        <p>Try: archana / archana_123</p>
      </div>
    </div>
  );
}

export default Login;