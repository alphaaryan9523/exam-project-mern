import Home from './Home';
import Login from './Login';
import Register from './Register';
import Config from './Config'; // New Component
import { BrowserRouter, Routes, Route } from "react-router-dom";

function App() {
  return (
    <div style={{ marginTop : '-3.5rem' }}>
      <BrowserRouter >
        <Routes>
          <Route path="/" element={<Register />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/home" element={<Home />} />
          <Route path="/config" element={<Config />} /> {/* New Route */}
        </Routes>
      </BrowserRouter>
    </div>
  )
}

export default App;