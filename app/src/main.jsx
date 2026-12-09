import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import "./index.css";
import { ImageSocketProvider } from "./context/ImageSocketContext";
import { NotificationSocketProvider } from "./context/NotificationSocketContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ImageSocketProvider>
          <NotificationSocketProvider>
            <App />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  fontFamily: "Inter, sans-serif",
                  fontSize: "14px",
                },
              }}
            />
          </NotificationSocketProvider>
        </ImageSocketProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
