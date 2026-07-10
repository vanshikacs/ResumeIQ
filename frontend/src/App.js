import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Landing from "@/pages/Landing";
import Upload from "@/pages/Upload";
import Dashboard from "@/pages/Dashboard";
import History from "@/pages/History";
import About from "@/pages/About";

function App() {
    return (
        <div className="App app-shell min-h-screen relative overflow-hidden">
            <div className="page-orb page-orb-left" aria-hidden="true" />
            <div className="page-orb page-orb-right" aria-hidden="true" />
            <BrowserRouter>
                <Navbar />
                <main data-testid="main-content" className="relative z-10">
                    <Routes>
                        <Route path="/" element={<Landing />} />
                        <Route path="/upload" element={<Upload />} />
                        <Route path="/dashboard/:id" element={<Dashboard />} />
                        <Route path="/history" element={<History />} />
                        <Route path="/about" element={<About />} />
                    </Routes>
                </main>
                <Footer />
            </BrowserRouter>
        </div>
    );
}

export default App;
