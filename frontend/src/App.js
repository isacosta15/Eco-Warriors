import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import EcoWarriors from "./components/EcoWarriors";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<EcoWarriors />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
