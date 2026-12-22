import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SiteHeader from "../components/SiteHeader.jsx";
import {
  ROLES,
  ROLE_LABELS,
  getCurrentUser,
  getUserProfile,
  loadRoleRegistry,
  loadUsers,
  normalizeEmail,
  registerEmailByAdmin,
  removeEmailByAdmin,
  updateUserRoleByAdmin,
  updateUserProfileByAdmin,
} from "../utils/authStorage.js";

const PROFILE_PROGRAM_OPTIONS = [
  "Bridge course in mathematics (Six months)",
  "Diploma in Community Counseling",
  "B.Tech Ed in Information Technology",
  "B.Ed Mathematics",
  "Bachelor in Chinese Language Teaching (CLT)",
  "BA (English Studies)- BEd (TESOL)",
  "BEd TCSOL with TESOL Minor.",
  "Bed in Basic and Early Education",
  "Post-Graduate Diploma in Education - Technical Vocational Instruction (PGDE-TVI)",
  "PGDE in Yakthung Language Teaching (PGDE-YLT)",
  "PGDE in Maithili Language Teaching (PGDE-MLT)",
  "PGD (Educational Management)",
  "PGD (Primary Education)",
  "PGD (Early Childhood Development)",
  "PGDE STEAM Leadership",
  "PGD Inclusive and Special Needs Education",
  "Post-Graduate Diploma in Tamang Language Teaching",
];

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

export default function RoleManagement() {
  const currentUser = getCurrentUser();
  const [registry, setRegistry] = useState(loadRoleRegistry);
  const [users, setUsers] = useState(loadUsers);
  const [searchQuery, setSearchQuery] = useState("");
  const [confirmRemoveEmail, setConfirmRemoveEmail] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [profileEmail, setProfileEmail] = useState("");
  const [profileForm, setProfileForm] = useState({
    gender: "",
    batch: "",
    enrolledProgram: "",
    contactNumber: "",
  });

  // Add User modal state
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("contributor");
  const [password, setPassword] = useState("");
  const [userFormError, setUserFormError] = useState("");

  useEffect(() => {
    if (!addUserOpen && !profileEmail) return;
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setAddUserOpen(false);
        setProfileEmail("");
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [addUserOpen, profileEmail]);

  function refreshData(nextRegistry) {
    setRegistry(nextRegistry || loadRoleRegistry());
    setUsers(loadUsers());
  }

  function openAddUserModal() {
    setUserFormError("");
    setProfileForm({
      gender: "",
      batch: "",
      enrolledProgram: "",
      contactNumber: "",
    });
    setAddUserOpen(true);
  }

  function closeAddUserModal() {
    setAddUserOpen(false);
    setUserFormError("");
  }

  function handleAddUser(event) {
    event.preventDefault();
    const result = registerEmailByAdmin({ email, role, fullName, password, personalInfo: profileForm });
    if (!result.ok) {
      setUserFormError(result.error);
      return;
    }

    refreshData(result.registry);
    const addedEmail = email.trim().toLowerCase();
    const addedRole = ROLE_LABELS[role];
    setEmail("");
    setFullName("");
    setRole("contributor");
    setPassword("");
    setProfileForm({
      gender: "",
      batch: "",
      enrolledProgram: "",
      contactNumber: "",
    });
    setUserFormError("");
    setAddUserOpen(false);
    setFeedback({
      type: "success",
      message: `Added ${addedEmail} as ${addedRole}.`,
    });
  }

  function handleRoleChange(targetEmail, nextRole) {
    const result = updateUserRoleByAdmin(targetEmail, nextRole);
    if (!result.ok) {
      setFeedback({ type: "error", message: result.error });
      return;
    }
    refreshData(result.registry);
    setFeedback({
      type: "success",
      message: `Updated ${targetEmail} to ${ROLE_LABELS[nextRole]}.`,
    });
  }

  function handleRemove(targetEmail) {
    const result = removeEmailByAdmin(targetEmail);
    setConfirmRemoveEmail(null);
    if (!result.ok) {
      setFeedback({ type: "error", message: result.error });
      return;
    }
    refreshData(result.registry);
    setFeedback({ type: "success", message: `Removed ${targetEmail} from the system.` });
  }

  function openProfileEditor(targetEmail) {
    const profile = getUserProfile(targetEmail);
    setProfileForm({
      gender: profile.gender || "",
      batch: profile.batch || "",
      enrolledProgram: profile.enrolledProgram || "",
      contactNumber: profile.contactNumber || "",
    });
    setProfileEmail(targetEmail);
  }

  function handleProfileSave(event) {
    event.preventDefault();
    const result = updateUserProfileByAdmin(profileEmail, profileForm);
    if (!result.ok) {
      setFeedback({ type: "error", message: result.error });
      return;
    }
    setProfileEmail("");
    setFeedback({ type: "success", message: `Updated personal information for ${profileEmail}.` });
  }

  if (currentUser?.role !== "admin") {
    return (
      <main className="home-page">
        <SiteHeader />
        <section className="home-content">
          <div className="posts-empty-state">
            <h2>Admin Access Required</h2>
            <p>Only administrators can manage user emails and roles.</p>
            <div className="admin-denied-actions">
              <Link className="new-post-btn admin-link-btn" to="/home">
                Back to Home
              </Link>
              <Link className="post-cancel-btn admin-link-btn" to="/login">
                Sign in as Admin
              </Link>
            </div>
          </div>
        </section>
      </main>
    );
  }

  const activeEmailSet = new Set(users.map((user) => normalizeEmail(user.email)));
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredRegistry = registry.filter((entry) => {
    if (!normalizedQuery) return true;
    return (
      String(entry.email || "").toLowerCase().includes(normalizedQuery) ||
      String(entry.fullName || "").toLowerCase().includes(normalizedQuery) ||
      String(ROLE_LABELS[entry.role] || entry.role || "").toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <main className="home-page">
      <SiteHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search users by email, name, or role..."
      />
      <section className="home-content">
        <div className="admin-header-row">
          <div className="saved-header admin-header-copy">
            <h1>Role &amp; Email Management</h1>
            <p>
              Register new users, update assigned roles (Visitor, Contributor, Sub-admin, or Administrator), and
              manage email addresses.
            </p>
          </div>
          <button
            type="button"
            className="admin-action-btn primary"
            onClick={openAddUserModal}
          >
            <PlusIcon />
            Add User
          </button>
        </div>

        {feedback.message && (
          <div
            className={`admin-feedback-banner ${feedback.type === "error" ? "error" : "success"}`}
            role="status"
          >
            <span>{feedback.message}</span>
            <button
              type="button"
              className="admin-feedback-close"
              aria-label="Dismiss message"
              onClick={() => setFeedback({ type: "", message: "" })}
            >
              ×
            </button>
          </div>
        )}

        <div className="notes-table-card">
          <div className="admin-table-header-row">
            <h2 className="admin-section-title admin-table-heading">Registered Users</h2>
            <span className="results-count">
              {filteredRegistry.length} of {registry.length} user
              {registry.length === 1 ? "" : "s"}
            </span>
          </div>
          <table className="notes-table">
            <thead>
              <tr>
                <th scope="col">Email</th>
                <th scope="col">Name</th>
                <th scope="col">Role</th>
                <th scope="col">Status</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredRegistry.length === 0 ? (
                <tr>
                  <td colSpan={5} className="notes-table-empty">
                    No users match &quot;{searchQuery.trim()}&quot;.
                  </td>
                </tr>
              ) : (
                filteredRegistry.map((entry) => {
                  const normalized = normalizeEmail(entry.email);
                  const isActive = activeEmailSet.has(normalized);
                  const isSelf = normalizeEmail(currentUser.email) === normalized;
                  const isConfirming = confirmRemoveEmail === entry.email;
                  return (
                    <tr key={entry.email}>
                      <td className="admin-email-cell">{entry.email}</td>
                      <td>{entry.fullName || "—"}</td>
                      <td>
                        <select
                          aria-label={`Role for ${entry.email}`}
                          className="admin-role-select"
                          value={entry.role}
                          onChange={(event) => handleRoleChange(entry.email, event.target.value)}
                        >
                          {ROLES.map((item) => (
                            <option key={item} value={item}>
                              {ROLE_LABELS[item]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <span className={`admin-status-badge ${isActive ? "active" : "pending"}`}>
                          {isActive ? "Active" : "Password not set"}
                        </span>
                      </td>
                      <td>
                        <div className="admin-mod-actions">
                          <button
                            type="button"
                            className="post-cancel-btn admin-remove-btn"
                            onClick={() => openProfileEditor(entry.email)}
                          >
                            Edit Info
                          </button>
                          {isConfirming ? (
                            <>
                            <button
                              type="button"
                              className="admin-mod-btn delete"
                              onClick={() => handleRemove(entry.email)}
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              className="post-cancel-btn admin-remove-btn"
                              onClick={() => setConfirmRemoveEmail(null)}
                            >
                              Cancel
                            </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="post-cancel-btn admin-remove-btn"
                              disabled={isSelf}
                              title={isSelf ? "You cannot remove your own active admin account" : ""}
                              onClick={() => setConfirmRemoveEmail(entry.email)}
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {addUserOpen && (
        <div
          className="post-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="roles-add-user-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeAddUserModal();
          }}
        >
          <div className="post-modal-card admin-modal-card">
            <div className="post-modal-header">
              <h2 id="roles-add-user-title" className="admin-modal-title">
                Add User
              </h2>
              <button
                type="button"
                className="post-modal-close"
                aria-label="Close modal"
                onClick={closeAddUserModal}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAddUser} noValidate>
              <div className="upload-field">
                <label className="upload-field-label" htmlFor="roles-user-email">
                  Email <span className="upload-required">*</span>
                </label>
                <input
                  id="roles-user-email"
                  className="upload-field-input"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (userFormError) setUserFormError("");
                  }}
                  placeholder="user@university.edu"
                  required
                />
              </div>

              <div className="upload-field">
                <label className="upload-field-label" htmlFor="roles-user-role">
                  Role <span className="upload-required">*</span>
                </label>
                <select
                  id="roles-user-role"
                  className="upload-field-input"
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                >
                  {ROLES.map((item) => (
                    <option key={item} value={item}>
                      {ROLE_LABELS[item]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="upload-field">
                <label className="upload-field-label" htmlFor="roles-user-name">
                  Full Name <span className="upload-required">*</span>
                </label>
                <input
                  id="roles-user-name"
                  className="upload-field-input"
                  type="text"
                  value={fullName}
                  onChange={(event) => {
                    setFullName(event.target.value);
                    if (userFormError) setUserFormError("");
                  }}
                  placeholder="e.g. Dr. Maya Sharma"
                  required
                />
              </div>

              <div className="upload-field">
                <label className="upload-field-label" htmlFor="roles-user-password">
                  Initial Password <span className="upload-required">*</span>
                </label>
                <input
                  id="roles-user-password"
                  className="upload-field-input"
                  type="password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (userFormError) setUserFormError("");
                  }}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  required
                />
              </div>

              <div className="upload-field">
                <label className="upload-field-label" htmlFor="roles-add-profile-gender">
                  Gender
                </label>
                <select
                  id="roles-add-profile-gender"
                  className="upload-field-input"
                  value={profileForm.gender}
                  onChange={(event) =>
                    setProfileForm((current) => ({ ...current, gender: event.target.value }))
                  }
                >
                  <option value="">Not set</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>

              <div className="upload-field">
                <label className="upload-field-label" htmlFor="roles-add-profile-batch">
                  Batch
                </label>
                <input
                  id="roles-add-profile-batch"
                  className="upload-field-input"
                  type="text"
                  value={profileForm.batch}
                  onChange={(event) =>
                    setProfileForm((current) => ({ ...current, batch: event.target.value }))
                  }
                  placeholder="e.g. 2024-2028"
                />
              </div>

              <div className="upload-field">
                <label className="upload-field-label" htmlFor="roles-add-profile-program">
                  Enrolled Program
                </label>
                <select
                  id="roles-add-profile-program"
                  className="upload-field-input"
                  value={profileForm.enrolledProgram}
                  onChange={(event) =>
                    setProfileForm((current) => ({
                      ...current,
                      enrolledProgram: event.target.value,
                    }))
                  }
                >
                  <option value="">Select enrolled program</option>
                  {PROFILE_PROGRAM_OPTIONS.map((program) => (
                    <option key={program} value={program}>
                      {program}
                    </option>
                  ))}
                </select>
              </div>

              <div className="upload-field">
                <label className="upload-field-label" htmlFor="roles-add-profile-contact">
                  Contact Number
                </label>
                <input
                  id="roles-add-profile-contact"
                  className="upload-field-input"
                  type="tel"
                  value={profileForm.contactNumber}
                  onChange={(event) =>
                    setProfileForm((current) => ({
                      ...current,
                      contactNumber: event.target.value,
                    }))
                  }
                  placeholder="Enter contact number"
                />
              </div>

              {userFormError && (
                <p className="upload-error" role="alert">
                  {userFormError}
                </p>
              )}

              <div className="post-composer-actions">
                <button type="button" className="post-cancel-btn" onClick={closeAddUserModal}>
                  Cancel
                </button>
                <button type="submit" className="post-publish-btn">
                  Add User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {profileEmail && (
        <div
          className="post-modal-backdrop"
          role="presentation"
          onClick={() => setProfileEmail("")}
        >
          <div
            className="post-modal-card admin-modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="roles-profile-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="post-modal-header">
              <h2 id="roles-profile-title" className="admin-modal-title">
                Edit Personal Information
              </h2>
              <button
                type="button"
                className="post-modal-close"
                aria-label="Close modal"
                onClick={() => setProfileEmail("")}
              >
                ×
              </button>
            </div>
            <p className="settings-profile-email">{profileEmail}</p>
            <form onSubmit={handleProfileSave}>
              <div className="upload-field">
                <label className="upload-field-label" htmlFor="roles-profile-gender">Gender</label>
                <select
                  id="roles-profile-gender"
                  className="upload-field-input"
                  value={profileForm.gender}
                  onChange={(event) =>
                    setProfileForm((current) => ({ ...current, gender: event.target.value }))
                  }
                >
                  <option value="">Not set</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
              <div className="upload-field">
                <label className="upload-field-label" htmlFor="roles-profile-batch">Batch</label>
                <input
                  id="roles-profile-batch"
                  className="upload-field-input"
                  type="text"
                  value={profileForm.batch}
                  onChange={(event) =>
                    setProfileForm((current) => ({ ...current, batch: event.target.value }))
                  }
                />
              </div>
              <div className="upload-field">
                <label className="upload-field-label" htmlFor="roles-profile-program">
                  Enrolled Program
                </label>
                <select
                  id="roles-profile-program"
                  className="upload-field-input"
                  value={profileForm.enrolledProgram}
                  onChange={(event) =>
                    setProfileForm((current) => ({
                      ...current,
                      enrolledProgram: event.target.value,
                    }))
                  }
                >
                  <option value="">Select enrolled program</option>
                  {profileForm.enrolledProgram &&
                    !PROFILE_PROGRAM_OPTIONS.includes(profileForm.enrolledProgram) && (
                      <option value={profileForm.enrolledProgram}>
                        {profileForm.enrolledProgram}
                      </option>
                    )}
                  {PROFILE_PROGRAM_OPTIONS.map((program) => (
                    <option key={program} value={program}>
                      {program}
                    </option>
                  ))}
                </select>
              </div>
              <div className="upload-field">
                <label className="upload-field-label" htmlFor="roles-profile-contact">
                  Contact Number
                </label>
                <input
                  id="roles-profile-contact"
                  className="upload-field-input"
                  type="tel"
                  value={profileForm.contactNumber}
                  onChange={(event) =>
                    setProfileForm((current) => ({
                      ...current,
                      contactNumber: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="post-composer-actions">
                <button
                  type="button"
                  className="post-cancel-btn"
                  onClick={() => setProfileEmail("")}
                >
                  Cancel
                </button>
                <button type="submit" className="post-publish-btn">
                  Save Information
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
