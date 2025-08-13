import { HashRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import ResumeDatabase from './components/ResumeDatabase';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-black text-white">
        <nav className="bg-gray-900 p-4">
          <div className="container mx-auto flex justify-between items-center">
            <div className="text-xl font-bold">ResParser AI</div>
            <div className="space-x-4">
              <Link to="/" className="hover:text-blue-400">Home</Link>
              <Link to="/database" className="hover:text-blue-400">Resume Database</Link>
            </div>
          </div>
        </nav>
        
        <div className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/database" element={<ResumeDatabase />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
