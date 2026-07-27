/* eslint-disable no-unused-vars */
import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Logo } from "../../components/layout/AppLayout";
import ShareNoteModal from "../../components/notes/ShareNoteModal";
import ConfirmationDialog from "../../components/ui/ConfirmationDialog";
import { Avatar, Badge, Button, EmptyState, Icon } from "../../components/ui";
import { activities, notes, users } from "../../constants/mockData";
import { useAuth } from "../../context/AuthContext";
import { useNotification } from "../../context/NotificationContext";
import { loginSchema, noteSchema, profileSchema, registerSchema } from "../../validations/schemas";

export function NotFoundPage() {
  return (
    <main className="not-found">
      <Logo />
      <div>
        <span>404</span>
        <h1>This page slipped away.</h1>
        <p>The note or page you’re looking for may have moved, or perhaps it never existed.</p>
        <Link className="button button--primary" to="/dashboard">
          Return to dashboard <Icon name="arrow" />
        </Link>
      </div>
    </main>
  );
}
