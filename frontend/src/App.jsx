import { Routes, Route } from "react-router-dom";
import "./App.css";
import Home from "./Home.jsx";
import MatchDetail from "./MatchDetail.jsx";
import CommentsPage from "./CommentsPage.jsx";
import HowItWorks from "./HowItWorks.jsx";
import Leaderboard from "./Leaderboard.jsx";
import Compare from "./Compare.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/match/:id" element={<MatchDetail />} />
      <Route path="/match/:id/comments" element={<CommentsPage />} />
      <Route path="/how-it-works" element={<HowItWorks />} />
      <Route path="/leaderboard" element={<Leaderboard />} />
      <Route path="/compare" element={<Compare />} />
    </Routes>
  );
}

export default App;
