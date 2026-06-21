import { createBrowserRouter, RouterProvider, Navigate } from "react-router";
import { RequireAuth } from "./RequireAuth";
import { RequireRole } from "./RequireRole";
import { AppShell } from "./AppShell";

import { LoginPage } from "../pages/auth/LoginPage";
import { RegisterPage } from "../pages/auth/RegisterPage";

import { DashboardPage } from "../pages/dashboard/DashboardPage";
import { StudentsListPage } from "../pages/students/StudentsListPage";
import { StudentImportWizardPage } from "../pages/students/StudentImportWizardPage";
import { SubjectsListPage } from "../pages/subjects/SubjectsListPage";
import { GradeRulesListPage } from "../pages/grade-rules/GradeRulesListPage";
import { ExamsListPage } from "../pages/exams/ExamsListPage";
import { ExamDetailPage } from "../pages/exams/ExamDetailPage";

// Dummy pages for now
const Dummy = ({ title }: { title: string }) => <div className="p-4 bg-surface border rounded shadow-sm"><h1>{title}</h1></div>;

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
  {
    path: "/",
    element: <RequireAuth />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: "dashboard", element: <DashboardPage /> },
          { path: "profile", element: <Dummy title="Profile" /> },
          { path: "subjects", element: <SubjectsListPage /> },
          { path: "grade-rules", element: <GradeRulesListPage /> },
          { path: "exams", element: <ExamsListPage /> },
          { path: "exams/:id", element: <ExamDetailPage /> },
          
          // Admin only routes
          {
            element: <RequireRole role="SCHOOL_ADMIN" />,
            children: [
              { path: "students", element: <StudentsListPage /> },
              { path: "students/import", element: <StudentImportWizardPage /> },
              { path: "templates", element: <Dummy title="Templates" /> },
              { path: "audit-log", element: <Dummy title="Audit Log" /> },
            ],
          },
        ],
      },
    ],
  },
]);
