
import { createBrowserRouter } from "react-router-dom";

import Home from "../features/home/pages/Home";
import Login from "../features/auth/pages/Login";
import Register from "../features/auth/pages/Register";

import StudentDashboard from "../features/Student/dashboard/pages/StudentDashboard";
import MentorDiscovery from "../features/Student/pages/MentorDiscovery";
import MentorDetails from "../features/Student/pages/MentorDetails";
import SessionBooking from "../features/Student/pages/SessionBooking";
import StudentSessions from "../features/Student/dashboard/pages/StudentSessions";

import MentorDashboard from "../features/Mentor/dashboard/pages/MentorDashboard";
import MentorExpertise from "../features/Mentor/expertise/pages/MentorExpertise";
import MentorAvailability from "../features/Mentor/availability/pages/MentorAvailability";
import MentorSessions from "../features/Mentor/dashboard/pages/MentorSessions";

import VideoCallPage from "../features/video-call/pages/VideoCallPage";

import ProtectedRoute from "../components/common/ProtectedRoute";
import AIAgentPage from "../features/ai-agent/pages/AIAgentPage";
import StudentProfilePage from "../features/Student/pages/StudentProfile";
import MentorProfilePage from "../features/Mentor/dashboard/pages/MentorProfile";

const router = createBrowserRouter([
  // Public routes
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },

  // Video call route - Student and Mentor
  {
    path: "/call/:bookingId",
    element: (
      <ProtectedRoute allowedRoles={["STUDENT", "MENTOR"]}>
        <VideoCallPage />
      </ProtectedRoute>
    ),
  },

  // Student routes
  {
    path: "/student/dashboard",
    element: (
      <ProtectedRoute allowedRoles={["STUDENT"]}>
        <StudentDashboard />
      </ProtectedRoute>
    ),
  },
  {
  path: "/student/ai-mentor",
  element: (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <AIAgentPage />
    </ProtectedRoute>
  ),
},
{
  path: "/student/profile",
  element: (
    <ProtectedRoute allowedRoles={["STUDENT"]}>
      <StudentProfilePage />
    </ProtectedRoute>
  ),
},
  {
    path: "/student/mentors",
    element: (
      <ProtectedRoute allowedRoles={["STUDENT"]}>
        <MentorDiscovery />
      </ProtectedRoute>
    ),
  },
  {
    path: "/student/mentors/:mentorId",
    element: (
      <ProtectedRoute allowedRoles={["STUDENT"]}>
        <MentorDetails />
      </ProtectedRoute>
    ),
  },
  {
    path: "/student/mentors/:mentorId/book/:availabilityId",
    element: (
      <ProtectedRoute allowedRoles={["STUDENT"]}>
        <SessionBooking />
      </ProtectedRoute>
    ),
  },
  {
    path: "/student/sessions",
    element: (
      <ProtectedRoute allowedRoles={["STUDENT"]}>
        <StudentSessions />
      </ProtectedRoute>
    ),
  },

  // Mentor routes
  {
    path: "/mentor/dashboard",
    element: (
      <ProtectedRoute allowedRoles={["MENTOR"]}>
        <MentorDashboard />
      </ProtectedRoute>
    ),
  },
  {
  path: "/mentor/profile",
  element: (
    <ProtectedRoute allowedRoles={["MENTOR"]}>
      <MentorProfilePage />
    </ProtectedRoute>
  ),
},
  {
    path: "/mentor/sessions",
    element: (
      <ProtectedRoute allowedRoles={["MENTOR"]}>
        <MentorSessions />
      </ProtectedRoute>
    ),
  },
  {
    path: "/mentor/expertise",
    element: (
      <ProtectedRoute allowedRoles={["MENTOR"]}>
        <MentorExpertise />
      </ProtectedRoute>
    ),
  },
  {
    path: "/mentor/availability",
    element: (
      <ProtectedRoute allowedRoles={["MENTOR"]}>
        <MentorAvailability />
      </ProtectedRoute>
    ),
  },
]);

export default router;
