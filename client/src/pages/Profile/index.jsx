import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { Avatar, Badge, Button } from "../../components/ui";
import Modal from "../../components/ui/Modal";
import { useAuth } from "../../context/AuthContext";
import { useNotification } from "../../context/NotificationContext";
import { getAssetUrl } from "../../services/api";
import { profileService } from "../../services/profile.service";
import { profileSchema } from "../../validations/schemas";
import { zodFormResolver } from "../../validations/zodFormResolver";
import { Field, PageHeading } from "../PagePrimitives";

export function ProfilePage() {
  const { user, setUser, logout } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();
  const [requestError, setRequestError] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleting, setDeleting] = useState(false);
  const avatarInput = useRef(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodFormResolver(profileSchema),
    defaultValues: { name: "", email: "", institution: "", course: "", bio: "" },
  });

  useEffect(() => {
    profileService
      .get()
      .then((response) => {
        const profile = response.data.user;
        setUser(profile);
        reset({
          name: profile.fullName || "",
          email: profile.email || "",
          institution: profile.institution || "",
          course: profile.course || "",
          bio: profile.bio || "",
        });
      })
      .catch((error) => setRequestError(error.message));
  }, [reset, setUser]);

  const save = async (values) => {
    try {
      setRequestError("");
      const response = await profileService.update({
        fullName: values.name,
        institution: values.institution || null,
        course: values.course || null,
        bio: values.bio || null,
      });
      setUser(response.data.user);
      notify("Profile updated");
    } catch (error) {
      setRequestError(error.message);
    }
  };

  const uploadAvatar = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setRequestError("Choose a JPEG, PNG, or WebP image");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setRequestError("Profile pictures must be 2 MB or smaller");
      return;
    }

    try {
      setUploadingAvatar(true);
      setRequestError("");
      const response = await profileService.uploadAvatar(file);
      setUser(response.data.user);
      notify("Profile picture updated");
    } catch (error) {
      setRequestError(error.message);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const deleteAccount = async () => {
    if (!deletePassword) {
      setRequestError("Enter your current password to delete your account");
      return;
    }

    try {
      setDeleting(true);
      setRequestError("");
      await profileService.deleteAccount(deletePassword);
      notify("Account deleted successfully");
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      setRequestError(error.message);
      setDeleteOpen(false);
    } finally {
      setDeleting(false);
      setDeletePassword("");
    }
  };

  return (
    <>
      <PageHeading
        eyebrow="Account"
        title="Profile settings"
        text="Manage your personal information and account preferences."
      />
      <div className="profile-layout">
        <aside className="panel profile-card">
          <div className="profile-avatar">
            <Avatar name={user.fullName} size="xl" src={getAssetUrl(user.avatarPath)} />
            <button
              type="button"
              aria-label="Change profile picture"
              onClick={() => avatarInput.current?.click()}
              disabled={uploadingAvatar}
            >
              {uploadingAvatar ? "…" : "✎"}
            </button>
            <input
              ref={avatarInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={uploadAvatar}
              hidden
            />
          </div>
          <h3>{user.fullName}</h3>
          <p>
            {user.role} · Member since {new Date(user.createdAt).getFullYear()}
          </p>
          <Badge tone="mint">✓ Active account</Badge>
        </aside>
        <form className="panel profile-form" onSubmit={handleSubmit(save)}>
          <div className="panel__head">
            <div>
              <h3>Personal information</h3>
              <p>Visible to people you collaborate with.</p>
            </div>
          </div>
          {requestError && <p className="field__error">{requestError}</p>}
          <div className="field-grid">
            <Field label="Full name" error={errors.name}>
              <input {...register("name")} />
            </Field>
            <Field label="Email address" error={errors.email}>
              <input {...register("email")} disabled />
            </Field>
            <Field label="Institution" error={errors.institution}>
              <input {...register("institution")} />
            </Field>
            <Field label="Course" error={errors.course}>
              <input {...register("course")} />
            </Field>
          </div>
          <Field label="Bio" error={errors.bio}>
            <textarea {...register("bio")} rows="5" />
          </Field>
          <div className="form-actions">
            <Button type="submit" disabled={isSubmitting}>
              Save changes
            </Button>
          </div>
        </form>
      </div>
      <section className="panel profile-danger-zone">
        <div>
          <h3>Delete account</h3>
          <p>Permanently remove your account, notes, shared access, and uploaded files.</p>
        </div>
        <Button variant="danger" onClick={() => setDeleteOpen(true)}>
          Delete my account
        </Button>
      </section>
      <Modal
        open={deleteOpen}
        title="Permanently delete your account?"
        description="This action cannot be undone. All notes, shares, PDFs, and profile data will be removed."
        onClose={() => {
          setDeleteOpen(false);
          setDeletePassword("");
        }}
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setDeleteOpen(false);
                setDeletePassword("");
              }}
            >
              Cancel
            </Button>
            <Button variant="danger" disabled={deleting} onClick={deleteAccount}>
              {deleting ? "Deleting…" : "Delete permanently"}
            </Button>
          </>
        }
      >
        <Field label="Current password">
          <input
            value={deletePassword}
            onChange={(event) => setDeletePassword(event.target.value)}
            type="password"
            autoComplete="current-password"
            placeholder="Enter your current password"
          />
        </Field>
      </Modal>
    </>
  );
}
