import { createBrowserRouter, Navigate, Outlet } from "react-router";
import BlankLayout from "../layouts/BlankLayout";
import AppLayout from "../layouts/AppLayout";
import Login from "../pages/Login";
import DashBoard from "../pages/DashBoard";
import ProtectedRoute from "../components/ProtectedRoute";
import Registration from "../pages/Registration";
import Users from "../pages/Users";
import Roles from "../pages/Roles";
import Permission from "../pages/Permission";
import User from "../pages/UserDetails";
import Test from "../pages/test";
import { RouteErrorFallback } from "../components/RouteErrorFallback";
import NotFound from "../pages/NotFound";
export const router = createBrowserRouter([
  {
    // Root layout route: its ErrorBoundary catches render errors from every child route.
    element: <Outlet />,
    ErrorBoundary: RouteErrorFallback,
    children: [
      {
        path: "/",
        element: <Navigate to="/login" replace />,
      },
      {
        element: <BlankLayout />,
        children: [
          {
            path: "/login",
            element: <Login />,
          },
          {
            path: "/register",
            element: <Registration />,
          },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              {
                element: <DashBoard />,
                path: "/dashboard",
              },
              {
                element: <Permission />,
                path: "/permission",
              },
              {
                element: <Roles />,
                path: "/roles",
              },
              {
                element: <Users />,
                path: "/users",
              },
              {
                element: <User />,
                path: "/user/:id",
              },
              {
                element: <Test />,
                path: "/test",
              },
            ],
          },
        ],
      },
      {
        // Catch-all route for unknown URLs.
        path: "*",
        element: <NotFound  />,
      },
    ],
  },
]);
