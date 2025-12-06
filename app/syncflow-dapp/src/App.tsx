import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout/Layout";
import { Dashboard } from "./pages/Dashboard";
import { WorkshopPage } from "./pages/WorkshopPage";

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/board/:boardId" element={<WorkshopPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
