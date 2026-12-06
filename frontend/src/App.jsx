import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Login/Login.jsx";
import Register from "./pages/Register/Register.jsx";
import ResetPassword from "./pages/ResetPassword/ResetPassword.jsx";

import Home from "./pages/Home/Home.jsx";
import Profile from "./pages/Profile/Profile.jsx";
import EditProfile from "./pages/EditProfile/EditProfile.jsx";
import Explore from "./pages/Explore/Explore.jsx";
import Post from "./pages/Post/Post.jsx";
import Messages from "./pages/Messages/Messages.jsx";

import MainLayout from "./layouts/MainLayout/MainLayout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import { useAuth } from "./hooks/useAuth.js";

import styles from "./App.module.scss";

function App() {
  const {
    isAuthenticated,
    loading,
    user,
  } = useAuth();

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <div className={styles.app}>
      <Routes>
        <Route
          path="/"
          element={
            <Navigate
              to={
                isAuthenticated
                  ? "/home"
                  : "/login"
              }
              replace
            />
          }
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />

        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="/home"
            element={<Home />}
          />

          <Route
            path="/profile"
            element={<Profile />}
          />

          <Route
            path="/profile/:userId"
            element={<Profile />}
          />

          <Route
            path="/profile/edit"
            element={
              <EditProfile
                key={String(
                  user?.id || user?._id
                )}
              />
            }
          />

          <Route
            path="/posts/:postId"
            element={<Post />}
          />

          <Route
            path="/explore"
            element={<Explore />}
          />

          <Route
            path="/messages"
            element={<Messages />}
          />

          <Route
            path="/messages/:userId"
            element={<Messages />}
          />
        </Route>

        <Route
          path="*"
          element={<p>Page not found.</p>}
        />
      </Routes>
    </div>
  );
}

export default App;