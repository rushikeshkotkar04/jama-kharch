import React, { useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function OAuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    async function getTokens() {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");

      if (!code) {
        alert("OAuth code missing");
        return;
      }

      try {
        const res = await axios.get(
          `http://localhost:5000/api/oauth/callback?code=${code}`
        );

        localStorage.setItem("googleTokens", JSON.stringify(res.data));

        navigate("/home");
      } catch (err) {
        console.error(err);
        alert("Login failed");
      }
    }

    getTokens();
  }, [navigate]);

  return <div>Logging you in…</div>;
}
