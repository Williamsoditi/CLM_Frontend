import { Route, Routes } from 'react-router-dom'
import './App.css'
import Home from './pages/Home'
import Contact from './pages/Contact'
import About from './pages/About'
import Roster from './pages/Roster'
import Schedule from './pages/Schedule'
import NotFound from './pages/NotFound'
import News from './pages/News'
import Result from './pages/Result'
import Programs from './pages/Programs'
import ScrollToTopButton from './components/ScrollToTopButton'

function App() {

  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/roster" element={<Roster />} />
        <Route path="/schedule" element={<Schedule />} />
        <Route path="/news" element={<News />} />
        <Route path="/programs" element={<Programs />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/results" element={<Result />} />
        {/* Wildcard route for 404 Not Found pages */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      <ScrollToTopButton />
    </>
  );
}

export default App
