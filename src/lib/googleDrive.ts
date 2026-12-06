export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  webViewLink?: string;
  iconLink?: string;
  thumbnailLink?: string;
  parents?: string[];
}

export type DriveCategory = 'all' | 'audio' | 'video' | 'image' | 'folder';

export class DriveAuthError extends Error {
  constructor(message = 'Google Drive session expired. Please sign in again.') {
    super(message);
    this.name = 'DriveAuthError';
  }
}

const DRIVE_API_BASE = 'https://www.googleapis.com/drive/v3';
const DRIVE_UPLOAD_BASE = 'https://www.googleapis.com/upload/drive/v3';

export const FOLDER_MIME_TYPE = 'application/vnd.google-apps.folder';

export function isAudioFile(file: DriveFile): boolean {
  if (file.mimeType.startsWith('audio/')) return true;
  return /\.(mp3|m4a|wav|aac|ogg|flac|wma)$/i.test(file.name);
}

export function isVideoFile(file: DriveFile): boolean {
  if (file.mimeType.startsWith('video/')) return true;
  return /\.(mp4|mov|webm|mkv|avi|m4v)$/i.test(file.name);
}

export function isImageFile(file: DriveFile): boolean {
  if (file.mimeType.startsWith('image/')) return true;
  return /\.(png|jpe?g|gif|webp|svg)$/i.test(file.name);
}

export function isFolder(file: DriveFile): boolean {
  return file.mimeType === FOLDER_MIME_TYPE;
}

export function formatFileSize(bytes?: string): string {
  if (!bytes) return '—';
  const num = Number(bytes);
  if (Number.isNaN(num) || num === 0) return '—';
  const units = ['B', 'KB', 'MB', 'GB'];
  let idx = 0;
  let value = num;
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024;
    idx++;
  }
  return `${value.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}

async function handleResponse(res: Response) {
  if (res.status === 401) {
    throw new DriveAuthError();
  }
  if (!res.ok) {
    let detail = `Google Drive request failed (${res.status})`;
    try {
      const errData = await res.json();
      if (errData?.error?.message) {
        detail = errData.error.message;
      }
    } catch {
      // Ignore JSON parse failure
    }
    throw new Error(detail);
  }
  return res;
}

export async function listDriveFiles(params: {
  accessToken: string;
  folderId?: string | null;
  search?: string;
  category?: DriveCategory;
  pageToken?: string;
}): Promise<{ files: DriveFile[]; nextPageToken?: string }> {
  const { accessToken, folderId, search, category = 'all', pageToken } = params;
  const clauses: string[] = ['trashed = false'];

  if (search && search.trim().length > 0) {
    const escaped = search.trim().replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    clauses.push(`name contains '${escaped}'`);
  } else if (folderId) {
    clauses.push(`'${folderId}' in parents`);
  } else if (category === 'all') {
    clauses.push(`'root' in parents`);
  }

  if (category === 'audio') {
    clauses.push(
      "(mimeType contains 'audio/' or name contains '.m4a' or name contains '.mp3' or name contains '.wav')"
    );
  } else if (category === 'video') {
    clauses.push(
      "(mimeType contains 'video/' or name contains '.mp4' or name contains '.mov')"
    );
  } else if (category === 'image') {
    clauses.push("mimeType contains 'image/'");
  } else if (category === 'folder') {
    clauses.push(`mimeType = '${FOLDER_MIME_TYPE}'`);
  }

  const queryParams = new URLSearchParams({
    q: clauses.join(' and '),
    pageSize: '30',
    orderBy: 'folder,modifiedTime desc',
    fields:
      'nextPageToken,files(id,name,mimeType,size,modifiedTime,webViewLink,iconLink,thumbnailLink,parents)',
    supportsAllDrives: 'true',
    includeItemsFromAllDrives: 'true',
  });

  if (pageToken) {
    queryParams.set('pageToken', pageToken);
  }

  const res = await handleResponse(
    await fetch(`${DRIVE_API_BASE}/files?${queryParams.toString()}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })
  );

  const data = await res.json();
  return {
    files: (data.files ?? []) as DriveFile[],
    nextPageToken: data.nextPageToken,
  };
}

export async function fetchDriveFileBlobUrl(
  fileId: string,
  accessToken: string
): Promise<string> {
  const res = await handleResponse(
    await fetch(`${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}?alt=media`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })
  );
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}

export async function uploadDriveFile(params: {
  file: File;
  parentId?: string | null;
  accessToken: string;
}): Promise<DriveFile> {
  const { file, parentId, accessToken } = params;
  const metadata: Record<string, unknown> = {
    name: file.name,
    mimeType: file.type || 'application/octet-stream',
  };
  if (parentId) {
    metadata.parents = [parentId];
  }

  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );
  form.append('file', file);

  const queryParams = new URLSearchParams({
    uploadType: 'multipart',
    fields: 'id,name,mimeType,size,modifiedTime,webViewLink,iconLink,thumbnailLink,parents',
  });

  const res = await handleResponse(
    await fetch(`${DRIVE_UPLOAD_BASE}/files?${queryParams.toString()}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: form,
    })
  );

  return (await res.json()) as DriveFile;
}

export async function createDriveFolder(params: {
  name: string;
  parentId?: string | null;
  accessToken: string;
}): Promise<DriveFile> {
  const { name, parentId, accessToken } = params;
  const body: Record<string, unknown> = {
    name: name.trim(),
    mimeType: FOLDER_MIME_TYPE,
  };
  if (parentId) {
    body.parents = [parentId];
  }

  const res = await handleResponse(
    await fetch(
      `${DRIVE_API_BASE}/files?fields=id,name,mimeType,size,modifiedTime,webViewLink,iconLink,parents`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      }
    )
  );

  return (await res.json()) as DriveFile;
}

export async function renameDriveFile(params: {
  fileId: string;
  newName: string;
  accessToken: string;
}): Promise<DriveFile> {
  const { fileId, newName, accessToken } = params;
  const res = await handleResponse(
    await fetch(
      `${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}?fields=id,name,mimeType,size,modifiedTime,webViewLink,iconLink,thumbnailLink,parents`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: newName.trim() }),
      }
    )
  );

  return (await res.json()) as DriveFile;
}

export async function deleteDriveFile(params: {
  fileId: string;
  accessToken: string;
}): Promise<void> {
  const { fileId, accessToken } = params;
  await handleResponse(
    await fetch(`${DRIVE_API_BASE}/files/${encodeURIComponent(fileId)}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })
  );
}
