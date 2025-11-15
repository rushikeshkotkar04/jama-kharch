import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Header from "./components/Header";
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import Footer from "./components/Footer";

export default function App(){
  const [session, setSession] = useState(JSON.parse(localStorage.getItem("session") || "null"));

  const handleSignedIn = (email) => {
    const s = { email };
    localStorage.setItem("session", JSON.stringify(s));
    setSession(s);
  };

  const handleSignOut = () => {
    localStorage.removeItem("session");
    setSession(null);
    window.location.href = "/";
  };

  return (
    <BrowserRouter>
      <div className="container">
        <Header session={session} onSignOut={handleSignOut} />
        <main>
          <Routes>
            <Route path="/" element={<LoginPage onSignedIn={handleSignedIn} />} />
            <Route path="/home" element={session ? <HomePage /> : <Navigate to="/" />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}