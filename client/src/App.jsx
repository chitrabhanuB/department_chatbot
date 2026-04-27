import { useState, useEffect } from "react";
import Login from "./Login";
import Dashboard from "./Dashboard";

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem("user");
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const handleUser = (data) => {
    if (data) {
      localStorage.setItem("user", JSON.stringify(data));
      setUser(data);
    } else {
      localStorage.removeItem("user");
      setUser(null);
    }
  };

  return (
    <>
      {user ? (
        <Dashboard user={user} setUser={handleUser} />
      ) : (
        <Login setUser={handleUser} />
      )}
    </>
  );
}

export default App;