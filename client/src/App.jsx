import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import { ActivityPage } from "./pages/Activity";
import { AdminPage } from "./pages/Admin";
import { DashboardPage } from "./pages/Dashboard";
import { HomePage } from "./pages/Home";
import LoginPage from "./pages/Login";
import { NoteEditorPage, NoteViewPage, NotesPage } from "./pages/Notes";
import { NotFoundPage } from "./pages/NotFound";
import { ProfilePage } from "./pages/Profile";
import PublicNotesPage from "./pages/PublicNotes";
import { SearchPage } from "./pages/Search";
import RegisterPage from "./pages/Register";
import SharedNotesPage from "./pages/SharedNotes";
import VerifyMfaPage from "./pages/VerifyMfa";
import ProtectedRoute from "./routes/ProtectedRoute";
import "./App.css";

const protectedPage = (page, allowedRoles) => (
  <ProtectedRoute allowedRoles={allowedRoles}>
    <AppLayout>{page}</AppLayout>
  </ProtectedRoute>
);

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verify-email" element={<VerifyMfaPage />} />
      <Route path="/dashboard" element={protectedPage(<DashboardPage />, ["STUDENT"])} />
      <Route path="/notes" element={protectedPage(<NotesPage />, ["STUDENT"])} />
      <Route path="/notes/new" element={protectedPage(<NoteEditorPage />, ["STUDENT"])} />
      <Route path="/notes/:id" element={protectedPage(<NoteViewPage />, ["STUDENT"])} />
      <Route path="/notes/:id/edit" element={protectedPage(<NoteEditorPage edit />, ["STUDENT"])} />
      <Route path="/shared" element={protectedPage(<SharedNotesPage />, ["STUDENT"])} />
      <Route path="/public" element={protectedPage(<PublicNotesPage />, ["STUDENT"])} />
      <Route path="/search" element={protectedPage(<SearchPage />, ["STUDENT"])} />
      <Route path="/profile" element={protectedPage(<ProfilePage />, ["STUDENT"])} />
      <Route path="/activity" element={protectedPage(<ActivityPage />, ["STUDENT"])} />
      <Route path="/admin" element={protectedPage(<AdminPage />, ["ADMIN"])} />
      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}
