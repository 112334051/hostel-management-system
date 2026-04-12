import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from './Components/Navbar'
import AuthModal from './Components/AuthModel'
import LeavePage from './Pages/LeavePage'
import MyRequests from "./Pages/MyRequests";
import LeaveRequests from "./Pages/LeaveRequests";
import LeaveReceipt from "./Components/LeaveReceipt";
import Profile from './Pages/Profile'
import RoomPage from "./Pages/RoomPage";
import Home from "./Pages/Home";




function App() {
  return (
    <Router>
      <Navbar />
      <AuthModal />

      <Routes>
        {/* ✅ Default route */}
        <Route path="/" element={<Home />} />
        <Route path="/my-requests" element={<MyRequests />} />
        <Route path="/leave-requests" element={<LeaveRequests />} />
        <Route path="/profile" element={<Profile />} />

<Route path="/rooms" element={<RoomPage />} />
<Route path="/receipt/:id" element={<LeaveReceipt />} />

        {/* Existing route */}
        <Route path="/apply-leave" element={<LeavePage />} />
      </Routes>
    </Router>
  );
}

export default App;