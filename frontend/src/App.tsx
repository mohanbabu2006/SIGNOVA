import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import { AuthProvider } from "./hooks/useAuth";
import About from "./pages/About";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import Landing from "./pages/Landing";
import Live from "./pages/Live";
import Login from "./pages/Login";
import ModelInfo from "./pages/ModelInfo";
import Settings from "./pages/Settings";
import SpeechToSign from "./pages/SpeechToSign";
import TextToSign from "./pages/TextToSign";

export default function App() {
  return (
    <AuthProvider><BrowserRouter><Routes><Route element={<Layout />}>
      <Route index element={<Landing />} /><Route path="login" element={<Login />} /><Route path="dashboard" element={<Dashboard />} />
      <Route path="live" element={<Live />} /><Route path="speech-to-sign" element={<SpeechToSign />} /><Route path="text-to-sign" element={<TextToSign />} />
      <Route path="history" element={<History />} /><Route path="model" element={<ModelInfo />} /><Route path="settings" element={<Settings />} /><Route path="about" element={<About />} />
      <Route path="*" element={<p>Page not found.</p>} />
    </Route></Routes></BrowserRouter></AuthProvider>
  );
}
