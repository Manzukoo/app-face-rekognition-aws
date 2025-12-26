import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import Loader from "../components/Loader";

const Home = lazy(() => import("../pages/Home"));
const Liveness = lazy(() => import("../pages/Liveness"));
const Result = lazy(() => import("../pages/Result"));

export default function AppRouter() {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/liveness" element={<Liveness />} />
        <Route path="/result" element={<Result />} />
      </Routes>
    </Suspense>
  );
}
