import "./css/App.css";
import { Routes, Route } from "react-router-dom";
import Home from "./screens/home.tsx";
import Chicken from "./screens/chicken.tsx";
import Chicken_dashboard from "./screens/chicken_dashboard.tsx";
import Coop from "./screens/coop.tsx";
import Navbar from "./components/navbar.tsx";

function App() {
  return (
    <>
      <Navbar />
      <main className='main-content'>
        <Routes>
          <Route path='/' element={<Home/>} />
          <Route path='/chicken' element={<Chicken/>} />
          <Route path='/chicken_dashboard' element={<Chicken_dashboard/>} />
          <Route path='/coop' element={<Coop/>} />
        </Routes>
      </main>
    </>
  );
}

export default App;
