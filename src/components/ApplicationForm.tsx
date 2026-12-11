import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  ImagePlus,
  Loader2,
  MapPin,
  Phone,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { COMPANY_INFO, JOB_ROLES, JobRoleId } from '../config/jobs';

interface ApplicationFormProps {
  selectedRole: JobRoleId;
  onSelectRole: (roleId: JobRoleId) => void;
}

interface FormErrors {
  fullName?: string;
  phone?: string;
  area?: string;
  summary?: string;
  confirmedLocation?: string;
}

interface UploadedFileInfo {
  fileName: string;
  sizeBytes: number;
  url: string;
  previewUrl?: string;
}

const EXPERIENCE_OPTIONS = ['Less than 1 Year', '1–2 Years', '3–5 Years', '5+ Years'];
const AVAILABILITY_OPTIONS = ['Immediate', 'Within 1 Week', '2 Weeks – 1 Month'];

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const MAX_CV_BYTES = 10 * 1024 * 1024;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

export const ApplicationForm: React.FC<ApplicationFormProps> = ({ selectedRole }) => {
  const activeRole = JOB_ROLES.find((r) => r.id === selectedRole) ?? JOB_ROLES[0];

  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const cvInputRef = useRef<HTMLInputElement | null>(null);
  const submitAnchorRef = useRef<HTMLAnchorElement | null>(null);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState('');
  const [experience, setExperience] = useState('1–2 Years');
  const [qualification, setQualification] = useState(activeRole.qualificationOptions[0]);
  const [summary, setSummary] = useState('');
  const [availability, setAvailability] = useState('Immediate');
  const [confirmedLocation, setConfirmedLocation] = useState(false);

  const [profilePhoto, setProfilePhoto] = useState<UploadedFileInfo | null>(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const [cvFile, setCvFile] = useState<UploadedFileInfo | null>(null);
  const [cvUploading, setCvUploading] = useState(false);
  const [cvError, setCvError] = useState<string | null>(null);

  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  useEffect(() => {
    setQualification(activeRole.qualificationOptions[0]);
    setSubmittedMessage(null);
  }, [activeRole.id]);

  useEffect(() => {
    return () => {
      if (profilePhoto?.previewUrl) {
        URL.revokeObjectURL(profilePhoto.previewUrl);
      }
    };
  }, [profilePhoto?.previewUrl]);

  const uploadFile = async (kind: 'photo' | 'cv', file: File) => {
    const isPhoto = kind === 'photo';
    const maxBytes = isPhoto ? MAX_PHOTO_BYTES : MAX_CV_BYTES;

    if (file.size > maxBytes) {
      const msg = isPhoto
        ? 'Profile image must be 5 MB or smaller.'
        : 'CV file must be 10 MB or smaller.';
      if (isPhoto) setPhotoError(msg);
      else setCvError(msg);
      return;
    }

    if (isPhoto) {
      setPhotoError(null);
      setPhotoUploading(true);
    } else {
      setCvError(null);
      setCvUploading(true);
    }

    try {
      const dataBase64 = await readFileAsDataUrl(file);
      const response = await fetch('./api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind,
          fileName: file.name,
          mimeType: file.type || '',
          dataBase64,
        }),
      });

      const rawText = await response.text();
      let result: { url?: string; error?: string } | null = null;
      try {
        result = JSON.parse(rawText) as { url?: string; error?: string };
      } catch {
        result = null;
      }

      if (!response.ok || !result?.url) {
        if (response.status === 404 || !result) {
          throw new Error(
            'File hosting endpoint is not active on this server. You may submit your details now without attaching a file.'
          );
        }
        throw new Error(result?.error || 'Upload failed. Please try another file.');
      }

      const normalizedPath = String(result.url).replace(/^\/+/, '');
      const hostedUrl = new URL(normalizedPath, window.location.href).href;
      if (isPhoto) {
        if (profilePhoto?.previewUrl) {
          URL.revokeObjectURL(profilePhoto.previewUrl);
        }
        setProfilePhoto({
          fileName: file.name,
          sizeBytes: file.size,
          url: hostedUrl,
          previewUrl: URL.createObjectURL(file),
        });
      } else {
        setCvFile({
          fileName: file.name,
          sizeBytes: file.size,
          url: hostedUrl,
        });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to upload file.';
      if (isPhoto) setPhotoError(message);
      else setCvError(message);
    } finally {
      if (isPhoto) setPhotoUploading(false);
      else setCvUploading(false);
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void uploadFile('photo', file);
    }
    e.target.value = '';
  };

  const handleCvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void uploadFile('cv', file);
    }
    e.target.value = '';
  };

  const clearPhoto = () => {
    if (profilePhoto?.previewUrl) {
      URL.revokeObjectURL(profilePhoto.previewUrl);
    }
    setProfilePhoto(null);
    setPhotoError(null);
  };

  const clearCv = () => {
    setCvFile(null);
    setCvError(null);
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }

    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      nextErrors.phone = 'Enter a valid mobile number (e.g., 0300 1234567).';
    }

    if (area.trim().length < 2) {
      nextErrors.area = 'Enter your current residential area in Lahore.';
    }

    if (summary.trim().length < 15) {
      nextErrors.summary =
        'Please write at least 1–2 sentences describing your relevant work experience.';
    }

    if (!confirmedLocation) {
      nextErrors.confirmedLocation =
        'Please confirm you can commute to Al-Kabir Town Phase II, Raiwind Road.';
    }

    return nextErrors;
  };

  const buildApplicationPayload = (): string => {
    const appliedAt = new Date().toLocaleDateString('en-PK', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const lines = [
      `*NEW JOB APPLICATION — ${COMPANY_INFO.name}*`,
      `Applied Date: ${appliedAt}`,
      '',
      `*1. CANDIDATE PROFILE*`,
      `• *Position Applied:* ${activeRole.title}`,
      `• *Full Name:* ${fullName.trim()}`,
      `• *Mobile Number:* ${phone.trim()}`,
      `• *Current Area (Lahore):* ${area.trim()}`,
      '',
      `*2. EXPERIENCE & QUALIFICATION*`,
      `• *Relevant Experience:* ${experience}`,
      `• *${activeRole.qualificationLabel}:* ${qualification}`,
      `• *Work Summary:* ${summary.trim()}`,
      '',
      `*3. AVAILABILITY & COMMUTE*`,
      `• *Availability to Join:* ${availability}`,
      `• *Office Location:* Confirmed (${COMPANY_INFO.fullAddress})`,
      '',
      `*4. PROFILE IMAGE & CV*`,
      `• *Profile Image:* ${profilePhoto ? profilePhoto.url : 'Not provided'}`,
      `• *CV / Resume:* ${cvFile ? cvFile.url : 'Not provided'}`,
    ];
    return lines.join('\n');
  };

  const buildSubmissionUrl = (message: string): string =>
    `https://api.whatsapp.com/send?phone=${COMPANY_INFO.whatsappDigits}&text=${encodeURIComponent(message)}`;

  const recordApplication = (formatted: string) => {
    void fetch('./api/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        roleId: activeRole.id,
        roleTitle: activeRole.title,
        position: activeRole.title,
        fullName: fullName.trim(),
        phone: phone.trim(),
        area: area.trim(),
        experience,
        qualification,
        summary: summary.trim(),
        availability,
        profilePhoto: profilePhoto
          ? {
              fileName: profilePhoto.fileName,
              sizeBytes: profilePhoto.sizeBytes,
              url: profilePhoto.url,
            }
          : null,
        cvFile: cvFile
          ? {
              fileName: cvFile.fileName,
              sizeBytes: cvFile.sizeBytes,
              url: cvFile.url,
            }
          : null,
        profilePhotoUrl: profilePhoto?.url ?? null,
        cvUrl: cvFile?.url ?? null,
        formattedMessage: formatted,
      }),
    }).catch(() => {});
  };

  const handleSubmitLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (photoUploading || cvUploading) {
      e.preventDefault();
      return;
    }

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      e.preventDefault();
      return;
    }

    const formatted = buildApplicationPayload();
    setSubmittedMessage(formatted);
    recordApplication(formatted);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (photoUploading || cvUploading) {
      return;
    }
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const formatted = buildApplicationPayload();
    setSubmittedMessage(formatted);
    recordApplication(formatted);

    if (submitAnchorRef.current) {
      submitAnchorRef.current.href = buildSubmissionUrl(formatted);
      submitAnchorRef.current.click();
    }
  };

  const liveSubmissionUrl = buildSubmissionUrl(buildApplicationPayload());
  const submissionUrl = submittedMessage ? buildSubmissionUrl(submittedMessage) : liveSubmissionUrl;

  return (
    <section id="apply-form" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div id="office-location" className="lg:col-span-5">
          <p className="text-xs font-semibold text-amber-800">Direct Application</p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 text-balance sm:text-3xl">
            Submit your application.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Fill out this brief screening form. Once submitted, your profile is forwarded directly to our
            hiring desk so management can review your experience and schedule an interview.
          </p>

          <div className="neu-surface mt-8 rounded-3xl p-6">
            <h3 className="font-display text-base font-semibold text-slate-900">
              {COMPANY_INFO.name} — Hiring Office
            </h3>

            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <span className="neu-inset-sm flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-amber-700">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="font-medium text-slate-900">Office Address</dt>
                  <dd className="mt-0.5 text-slate-600">{COMPANY_INFO.fullAddress}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="neu-inset-sm flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-amber-700">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="font-medium text-slate-900">Direct Hiring Line</dt>
                  <dd className="mt-0.5 font-mono text-slate-700 tabular-nums">
                    {COMPANY_INFO.phoneDisplay}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="neu-inset-sm flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-amber-700">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="font-medium text-slate-900">Interview Schedule</dt>
                  <dd className="mt-0.5 text-slate-600">{COMPANY_INFO.officeHours}</dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="neu-surface mt-6 rounded-3xl p-6">
            <h3 className="font-display text-sm font-semibold text-slate-900">How Screening Works</h3>
            <ol className="mt-4 space-y-3 text-sm text-slate-600">
              <li className="flex items-baseline gap-3">
                <span className="neu-inset-sm inline-flex h-6 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-semibold text-amber-800">
                  01
                </span>
                <span>Enter your contact details, primary strength, and client-handling experience.</span>
              </li>
              <li className="flex items-baseline gap-3">
                <span className="neu-inset-sm inline-flex h-6 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-semibold text-amber-800">
                  02
                </span>
                <span>Click Submit to forward your profile to our hiring team.</span>
              </li>
              <li className="flex items-baseline gap-3">
                <span className="neu-inset-sm inline-flex h-6 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-semibold text-amber-800">
                  03
                </span>
                <span>Shortlisted candidates are contacted directly for an office interview.</span>
              </li>
            </ol>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="neu-surface rounded-3xl p-6 sm:p-8">
            {submittedMessage ? (
              <div>
                <div className="flex items-start gap-3 pb-6">
                  <span className="neu-inset-sm flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-emerald-700">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-bold text-slate-900">
                      Application Submitted
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Thank you, <span className="font-semibold text-slate-900">{fullName.trim()}</span>.
                      Your application for <span className="font-semibold text-slate-900">{activeRole.title}</span>{' '}
                      has been prepared for our hiring desk.
                    </p>
                  </div>
                </div>

                <div className="neu-groove" aria-hidden="true" />

                <dl className="neu-inset mt-6 grid grid-cols-1 gap-4 rounded-2xl p-5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Position</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">{activeRole.title}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Mobile Number</dt>
                    <dd className="mt-0.5 font-mono text-slate-900 tabular-nums">{phone.trim()}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Area in Lahore</dt>
                    <dd className="mt-0.5 text-slate-900">{area.trim()}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Experience &amp; Availability</dt>
                    <dd className="mt-0.5 text-slate-900">
                      {experience} · {availability}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Profile Image</dt>
                    <dd className="mt-1 flex items-center gap-2 text-slate-900">
                      {profilePhoto ? (
                        <>
                          {profilePhoto.previewUrl && (
                            <img
                              src={profilePhoto.previewUrl}
                              alt="Uploaded profile"
                              className="h-7 w-7 rounded-lg object-cover shadow-sm"
                            />
                          )}
                          <span className="truncate">{profilePhoto.fileName}</span>
                        </>
                      ) : (
                        <span className="text-slate-500">Not attached</span>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">CV / Resume</dt>
                    <dd className="mt-1 truncate text-slate-900">
                      {cvFile ? cvFile.fileName : <span className="text-slate-500">Not attached</span>}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <a
                    href={submissionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="neu-btn-dark inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
                  >
                    <span>Confirm &amp; Finalize Submission</span>
                    <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>
                </div>

                <div className="mt-6 pt-5">
                  <div className="neu-groove mb-5" aria-hidden="true" />
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setSubmittedMessage(null)}
                      className="neu-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>Edit Application Details</span>
                    </button>
                    <p className="text-xs text-slate-600">
                      Direct Line: <span className="font-mono tabular-nums">{COMPANY_INFO.phoneDisplay}</span>
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div className="neu-inset rounded-2xl px-5 py-4">
                  <p className="text-xs font-medium text-slate-500">Applying For</p>
                  <p className="mt-0.5 font-display text-base font-bold text-slate-900">
                    {activeRole.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 tabular-nums">
                    {activeRole.eligibilityNote} <span aria-hidden="true">·</span> {activeRole.salary}{' '}
                    {activeRole.salaryDetail} <span aria-hidden="true">·</span> {activeRole.jobType}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="fullName" className="block text-sm font-medium text-slate-900">
                      Full Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                      }}
                      placeholder="e.g. Ayesha Siddiqui"
                      className={`neu-inset mt-2 block min-h-[46px] w-full rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        errors.fullName
                          ? 'ring-2 ring-red-500/80 focus:ring-red-400'
                          : 'focus:ring-amber-600/50'
                      }`}
                    />
                    {errors.fullName && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.fullName}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-slate-900">
                      Mobile Number <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                      }}
                      placeholder="e.g. 0300 1234567"
                      className={`neu-inset mt-2 block min-h-[46px] w-full rounded-xl px-4 py-2.5 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        errors.phone
                          ? 'ring-2 ring-red-500/80 focus:ring-red-400'
                          : 'focus:ring-amber-600/50'
                      }`}
                    />
                    {errors.phone && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.phone}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="area" className="block text-sm font-medium text-slate-900">
                      Current Area in Lahore <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="area"
                      type="text"
                      value={area}
                      onChange={(e) => {
                        setArea(e.target.value);
                        if (errors.area) setErrors((prev) => ({ ...prev, area: undefined }));
                      }}
                      placeholder="e.g. Raiwind Road, Johar Town, Bahria Town"
                      className={`neu-inset mt-2 block min-h-[46px] w-full rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        errors.area
                          ? 'ring-2 ring-red-500/80 focus:ring-red-400'
                          : 'focus:ring-amber-600/50'
                      }`}
                    />
                    {errors.area && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.area}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="qualification" className="block text-sm font-medium text-slate-900">
                      {activeRole.qualificationLabel}
                    </label>
                    <select
                      id="qualification"
                      value={qualification}
                      onChange={(e) => setQualification(e.target.value)}
                      className="neu-inset mt-2 block min-h-[46px] w-full rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600/50"
                    >
                      {activeRole.qualificationOptions.map((option) => (
                        <option key={option} value={option} className="bg-[#E6E9EF] text-slate-900">
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-medium text-slate-900">
                    Relevant Work Experience
                  </span>
                  <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {EXPERIENCE_OPTIONS.map((exp) => (
                      <button
                        key={exp}
                        type="button"
                        onClick={() => setExperience(exp)}
                        className={`min-h-[44px] rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 sm:text-sm ${
                          experience === exp
                            ? 'neu-btn-active text-amber-800 ring-1 ring-amber-600/35'
                            : 'neu-btn text-slate-700 hover:text-slate-950'
                        }`}
                      >
                        {exp}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="summary" className="block text-sm font-medium text-slate-900">
                    Brief Experience Summary <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    id="summary"
                    rows={3}
                    value={summary}
                    onChange={(e) => {
                      setSummary(e.target.value);
                      if (errors.summary) setErrors((prev) => ({ ...prev, summary: undefined }));
                    }}
                    placeholder={activeRole.summaryPlaceholder}
                    className={`neu-inset mt-2 block w-full rounded-xl px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      errors.summary
                        ? 'ring-2 ring-red-500/80 focus:ring-red-400'
                        : 'focus:ring-amber-600/50'
                    }`}
                  />
                  {errors.summary && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.summary}</span>
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-900">
                      Profile Image <span className="text-xs font-normal text-slate-500">(Optional · Max 5 MB)</span>
                    </label>
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoChange}
                      className="sr-only"
                      aria-label="Upload Profile Image"
                    />
                    {profilePhoto ? (
                      <div className="neu-inset mt-2 flex items-center justify-between gap-3 rounded-2xl p-3">
                        <div className="flex min-w-0 items-center gap-3">
                          {profilePhoto.previewUrl && (
                            <img
                              src={profilePhoto.previewUrl}
                              alt="Candidate profile preview"
                              className="h-11 w-11 shrink-0 rounded-xl object-cover shadow-sm"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-900">
                              {profilePhoto.fileName}
                            </p>
                            <p className="text-xs text-emerald-700 font-medium tabular-nums">
                              Uploaded · {formatBytes(profilePhoto.sizeBytes)}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={clearPhoto}
                          aria-label="Remove profile image"
                          className="neu-btn inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl text-slate-600 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => photoInputRef.current?.click()}
                        disabled={photoUploading}
                        className="neu-btn mt-2 flex min-h-[70px] w-full items-center gap-3 rounded-2xl px-4 py-3 text-left disabled:cursor-wait disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
                      >
                        <div className="neu-inset-sm flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-amber-700">
                          {photoUploading ? (
                            <Loader2 className="h-4 w-4 animate-spin text-amber-700" aria-hidden="true" />
                          ) : (
                            <ImagePlus className="h-4 w-4" aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className="block text-sm font-medium text-slate-900">
                            {photoUploading ? 'Uploading Profile Image...' : 'Upload Profile Image'}
                          </span>
                          <span className="block text-xs text-slate-500">JPG, PNG, or WEBP</span>
                        </div>
                      </button>
                    )}
                    {photoError && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{photoError}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-900">
                      Upload CV / Resume <span className="text-xs font-normal text-slate-500">(Optional · Max 10 MB)</span>
                    </label>
                    <input
                      ref={cvInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={handleCvChange}
                      className="sr-only"
                      aria-label="Upload CV or Resume"
                    />
                    {cvFile ? (
                      <div className="neu-inset mt-2 flex items-center justify-between gap-3 rounded-2xl p-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="neu-surface-sm flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-amber-700">
                            <FileText className="h-5 w-5" aria-hidden="true" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-900">{cvFile.fileName}</p>
                            <p className="text-xs text-emerald-700 font-medium tabular-nums">
                              Uploaded · {formatBytes(cvFile.sizeBytes)}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={clearCv}
                          aria-label="Remove CV file"
                          className="neu-btn inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl text-slate-600 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => cvInputRef.current?.click()}
                        disabled={cvUploading}
                        className="neu-btn mt-2 flex min-h-[70px] w-full items-center gap-3 rounded-2xl px-4 py-3 text-left disabled:cursor-wait disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
                      >
                        <div className="neu-inset-sm flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-amber-700">
                          {cvUploading ? (
                            <Loader2 className="h-4 w-4 animate-spin text-amber-700" aria-hidden="true" />
                          ) : (
                            <Upload className="h-4 w-4" aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className="block text-sm font-medium text-slate-900">
                            {cvUploading ? 'Uploading CV...' : 'Upload CV / Resume'}
                          </span>
                          <span className="block text-xs text-slate-500">PDF, DOC, or DOCX</span>
                        </div>
                      </button>
                    )}
                    {cvError && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{cvError}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-medium text-slate-900">
                    Availability to Join
                  </span>
                  <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {AVAILABILITY_OPTIONS.map((avail) => (
                      <button
                        key={avail}
                        type="button"
                        onClick={() => setAvailability(avail)}
                        className={`min-h-[44px] rounded-xl px-3 py-2 text-sm font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 ${
                          availability === avail
                            ? 'neu-btn-active text-amber-800 ring-1 ring-amber-600/35'
                            : 'neu-btn text-slate-700 hover:text-slate-950'
                        }`}
                      >
                        {avail}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="neu-inset flex cursor-pointer items-start gap-3 rounded-2xl p-4">
                    <input
                      type="checkbox"
                      checked={confirmedLocation}
                      onChange={(e) => {
                        setConfirmedLocation(e.target.checked);
                        if (errors.confirmedLocation) {
                          setErrors((prev) => ({ ...prev, confirmedLocation: undefined }));
                        }
                      }}
                      className="mt-0.5 h-4 w-4 rounded border-slate-400 text-amber-600 focus:ring-amber-600"
                    />
                    <span className="text-xs leading-relaxed text-slate-700 sm:text-sm">
                      I confirm my details are accurate and I am able to work full-time in Lahore at{' '}
                      <span className="font-semibold text-slate-900">{COMPANY_INFO.fullAddress}</span>.
                    </span>
                  </label>
                  {errors.confirmedLocation && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.confirmedLocation}</span>
                    </p>
                  )}
                </div>

                {photoUploading || cvUploading ? (
                  <button
                    type="button"
                    disabled
                    className="neu-btn-dark inline-flex min-h-[50px] w-full cursor-wait items-center justify-center rounded-2xl px-6 py-3.5 text-sm font-semibold whitespace-nowrap opacity-70"
                  >
                    Uploading files...
                  </button>
                ) : (
                  <a
                    ref={submitAnchorRef}
                    href={liveSubmissionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleSubmitLinkClick}
                    className="neu-btn-dark inline-flex min-h-[50px] w-full items-center justify-center rounded-2xl px-6 py-3.5 text-sm font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
                  >
                    Submit
                  </a>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
