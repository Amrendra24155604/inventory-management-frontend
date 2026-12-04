import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { Pencil, AlertCircle, Save } from "lucide-react";
import {
  authenticatedFetch,
  fetchCurrentUser,
  getCachedUser,
  setCachedUser,
} from "../../utils/auth.js";
import { BorderBeam } from "@/components/ui/border-beam";
import { BlurFade } from "@/components/ui/blur-fade";

const domainOptions = [
  "Web Development",
  "App Development",
  "Android/Spring Boot",
  "Internet of Things(IOT)",
  "Competitive Programming",
  "Machine Learning",
  "Administration",
  "Content Writing",
  "Graphic Design / UIUX",
  "Marketing & Management",
  "Video Editing / Photography",
];

function CompleteProfile() {
  const API_PORT = import.meta.env.VITE_API_PORT;

  const [name, setFullName] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [domain, setDomain] = useState("");
  const [profileData, setProfileData] = useState(getCachedUser);
  const [errorMessages, setErrorMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(() => {
    const cached = getCachedUser();
    return !cached?.rollNumber || !cached?.domain || !cached?.name;
  });
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const freshUser = await fetchCurrentUser();
        if (freshUser) {
          setProfileData(freshUser);
          setIsEditing(
            !freshUser.rollNumber || !freshUser.domain || !freshUser.name
          );
        }
      } catch (err) {
        console.error("Failed to fetch profile:", err);
      }
    };

    fetchProfile();
  }, []);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setErrorMessages([]);
    setLoading(true);

    try {
      let photoUrl = profileData?.photoUrl || null;

      if (photo) {
        const formData = new FormData();
        formData.append("photos", photo);

        const uploadRes = await authenticatedFetch(`${API_PORT}/api/v1/upload`, {
          method: "POST",
          body: formData,
        });
        const uploadData = await uploadRes.json();
        if (uploadRes.ok && uploadData.photos?.length > 0) {
          photoUrl = uploadData.photos[0];
        }
      }

      const response = await authenticatedFetch(
        `${API_PORT}/api/v1/auth/complete-profile`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, rollNumber, domain, photoUrl }),
        }
      );

      const data = await response.json();
      if (response.ok && data.data) {
        setProfileData(data.data);
        setCachedUser(data.data);
        setIsEditing(false);
        setPreview(null);
        toast.success("Profile updated.");
      } else {
        const messages = Array.isArray(data.errors)
          ? data.errors
          : [data.message || "Profile update failed"];
        setErrorMessages(messages);
      }
    } catch (err) {
      console.error("Profile update error:", err);
      setErrorMessages(["Something went wrong. Please try again."]);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setFullName(profileData?.name || "");
    setRollNumber(profileData?.rollNumber || "");
    setDomain(profileData?.domain || "");
  };

  const avatarLetter = profileData?.username?.charAt(0)?.toUpperCase() || "U";
  const avatarUrl = profileData?.photoUrl
    ? profileData.photoUrl
    : `https://ui-avatars.com/api/?name=${avatarLetter}&background=0ea5e9&color=fff&size=128&bold=true`;

  return (
    <main className="min-h-screen w-full flex items-center justify-center px-4 pt-8 pb-28 sm:px-6 lg:px-8">
      <BlurFade delay={0.05} className="w-full max-w-2xl">
        <div className="relative overflow-hidden backdrop-blur-xl bg-white/85 dark:bg-[#0a0e17]/95 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xl px-6 py-8 sm:px-9 sm:py-10">
          <BorderBeam
            size={140}
            duration={10}
            colorFrom="#312e81"
            colorTo="#a3e635"
          />

          <AnimatePresence mode="wait">
            {isEditing ? (
              <motion.form
                key="edit"
                onSubmit={handleSubmit}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-5"
              >
                <div className="text-center mb-4">
                  <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 font-display">
                    Complete your profile
                  </h1>
                  <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    Link your KIIT roll number and domain team to borrow components.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="profile-name"
                    className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200"
                  >
                    Full name
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    placeholder="Your full name"
                    value={name}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 text-sm text-slate-900 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-[#a3e635] focus:border-indigo-500 transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="profile-roll"
                    className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200"
                  >
                    Roll number
                  </label>
                  <input
                    id="profile-roll"
                    type="text"
                    placeholder="e.g., 2205xxxxx"
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 text-sm text-slate-900 dark:text-slate-50 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-[#a3e635] focus:border-indigo-500 transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="profile-domain"
                    className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200"
                  >
                    Domain
                  </label>
                  <select
                    id="profile-domain"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 text-sm text-slate-900 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-[#a3e635] focus:border-indigo-500 transition-colors"
                  >
                    <option value="">Select your domain</option>
                    {domainOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="profile-photo"
                    className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200"
                  >
                    Profile photo
                  </label>
                  <input
                    id="profile-photo"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setPhoto(file);
                      setPreview(URL.createObjectURL(file));
                    }}
                    className="w-full text-xs sm:text-sm file:mr-3 file:rounded-full file:border-0 file:bg-slate-950 dark:file:bg-[#a3e635] file:px-4 file:py-1.5 file:text-xs file:font-semibold file:text-white dark:file:text-slate-950 hover:file:opacity-90 cursor-pointer text-slate-600 dark:text-slate-300"
                  />
                  {(preview || avatarUrl) && (
                    <div className="pt-2 flex justify-center">
                      <img
                        src={preview || avatarUrl}
                        alt="Profile preview"
                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-2 border-indigo-500/60 dark:border-[#a3e635]/60 shadow-sm"
                      />
                    </div>
                  )}
                </div>

                {errorMessages.length > 0 && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50 dark:bg-rose-950/50 p-3 space-y-1"
                  >
                    {errorMessages.map((msg, idx) => (
                      <p
                        key={idx}
                        className="flex items-center gap-2 text-xs sm:text-sm text-rose-700 dark:text-rose-300"
                      >
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={2} aria-hidden="true" />
                        <span>{msg}</span>
                      </p>
                    ))}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#a3e635] px-5 py-2.5 text-sm font-bold text-slate-950 shadow-sm hover:bg-[#bef264] disabled:opacity-60 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                  >
                    <Save className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                    <span>{loading ? "Saving..." : "Save profile"}</span>
                  </button>
                  {profileData?.rollNumber && (
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-5 py-2.5 rounded-full border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </motion.form>
            ) : (
              <motion.div
                key="view"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center text-center"
              >
                {profileData?.role === "admin" && (
                  <span className="mb-3 px-3 py-1 rounded-full bg-slate-950 dark:bg-indigo-600 text-xs font-mono font-semibold text-white">
                    Admin
                  </span>
                )}

                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 font-display mb-6">
                  Your profile
                </h1>

                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-sky-500 shadow-md mb-4">
                  <img
                    src={avatarUrl}
                    alt="User avatar"
                    className="w-full h-full object-cover"
                  />
                </div>

                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50">
                  {profileData?.name || "Unknown user"}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                  {profileData?.email || "No email available"}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full mt-6 text-left">
                  <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl">
                    <p className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                      Roll number
                    </p>
                    <p className="text-sm sm:text-base font-bold font-mono text-slate-900 dark:text-slate-50 tabular-nums">
                      {profileData?.rollNumber || "Not set"}
                    </p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl">
                    <p className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                      Domain
                    </p>
                    <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50">
                      {profileData?.domain || "Not set"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleEdit}
                  className="mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-[#a3e635] px-6 py-2.5 text-sm font-bold text-slate-950 shadow-sm hover:bg-[#bef264] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                >
                  <Pencil className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                  <span>Edit profile</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </BlurFade>
    </main>
  );
}

export default CompleteProfile;
