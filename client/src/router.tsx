import { createBrowserRouter } from "react-router";
import PublicLayout from "./layouts/PublicLayout";
import LandingPage from "./pages/LandingPage";

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [{ path: "/", element: <LandingPage /> }],
  },
]);