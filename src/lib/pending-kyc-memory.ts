// In-memory only (never persisted to localStorage/sessionStorage)
// Holds uploaded KYC files briefly during client-side navigation from /quiz to /quiz/results.

interface PendingKycFiles {
  aadhaarFileUrl: string | null;
  userPhotoUrl: string | null;
}

let pendingFiles: PendingKycFiles = {
  aadhaarFileUrl: null,
  userPhotoUrl: null,
};

export function setPendingKycFiles(files: PendingKycFiles): void {
  pendingFiles = { ...files };
}

export function consumePendingKycFiles(): PendingKycFiles {
  const copy = { ...pendingFiles };
  pendingFiles = { aadhaarFileUrl: null, userPhotoUrl: null };
  return copy;
}
