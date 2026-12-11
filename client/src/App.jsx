import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import HomePage from './pages/HomePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/login"
            element={
              <section className="card">
                <h1>Log In</h1>
                <p>Login form coming in the next PR.</p>
              </section>
            }
          />
          <Route
            path="/signup"
            element={
              <section className="card">
                <h1>Sign Up</h1>
                <p>Sign-up form coming in the next PR.</p>
              </section>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
