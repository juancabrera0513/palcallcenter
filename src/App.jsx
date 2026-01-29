// src/App.jsx
import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import PostJob from "./pages/PostJob";
import NoExperience from "./pages/NoExperience";
import NotFound from "./pages/NotFound";
import Jobs from "./pages/Jobs";
import Admin from "./pages/Admin";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/post" element={<PostJob />} />
          <Route path="/no-experience" element={<NoExperience />} />
          <Route path="/jobs" element={<Jobs />} />

          {/* ✅ admin */}
          <Route path="/admin" element={<Admin />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}
