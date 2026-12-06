import { useState, useEffect, useCallback, useRef, type FormEvent, type ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { User } from 'firebase/auth';
import {
  Folder,
  Music,
  Video,
  Image as ImageIcon,
  FileText,
  Search,
  Upload,
  FolderPlus,
  RefreshCw,
  Trash2,
  Pencil,
  ExternalLink,
  Download,
  LogOut,
  Play,
  ChevronRight,
  HardDrive,
  AlertTriangle,
  X,
  Loader2,
  Check,
} from 'lucide-react';
import {
  initAuth,
  googleSignIn,
  getAccessToken,
  clearAccessToken,
  logout,
} from '../lib/googleAuth';
import {
  type DriveFile,
  type DriveCategory,
  DriveAuthError,
  listDriveFiles,
  fetchDriveFileBlobUrl,
  uploadDriveFile,
  createDriveFolder,
  renameDriveFile,
  deleteDriveFile,
  isAudioFile,
  isVideoFile,
  isImageFile,
  isFolder,
  formatFileSize,
} from '../lib/googleDrive';

interface Breadcrumb {
  id: string | null;
  name: string;
}

type ConfirmAction =
  | { type: 'delete'; file: DriveFile }
  | { type: 'rename'; file: DriveFile; newName: string };

interface DriveVaultSectionProps {
  activeAudioId?: string;
  activeVideoId?: string;
  onSelectAudio: (track: { id: string; name: string; url: string }) => void;
  onSelectVideo: (video: { id: string; name: string; url: string }) => void;
}

const CATEGORIES: { id: DriveCategory; label: string }[] = [
  { id: 'all', label: 'All Files' },
  { id: 'audio', label: 'Audio' },
  { id: 'video', label: 'Video' },
  { id: 'image', label: 'Images' },
  { id: 'folder', label: 'Folders' },
];

export default function DriveVaultSection({
  activeAudioId,
  activeVideoId,
  onSelectAudio,
  onSelectVideo,
}: DriveVaultSectionProps) {
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [files, setFiles] = useState<DriveFile[]>([]);
  const [nextPageToken, setNextPageToken] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadingFileId, setLoadingFileId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [category, setCategory] = useState<DriveCategory>('all');
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [breadcrumbs, setBreadcrumbs] = useState<Breadcrumb[]>([
    { id: null, name: 'My Drive' },
  ]);

  // Modals
  const [showNewFolderModal, setShowNewFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [renameTarget, setRenameTarget] = useState<DriveFile | null>(null);
  const [renameInput, setRenameInput] = useState('');
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [isMutating, setIsMutating] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const currentFolderId = breadcrumbs[breadcrumbs.length - 1]?.id ?? null;

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    setTimeout(() => {
      setNotice((prev) => (prev === msg ? null : prev));
    }, 4000);
  }, []);

  const loadFiles = useCallback(
    async (options?: {
      tokenOverride?: string;
      folderId?: string | null;
      search?: string;
      cat?: DriveCategory;
      pageToken?: string;
      append?: boolean;
    }) => {
      const token = options?.tokenOverride ?? (await getAccessToken());
      if (!token) {
        setNeedsAuth(true);
        return;
      }

      const append = options?.append ?? false;
      if (append) {
        setIsLoadingMore(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const result = await listDriveFiles({
          accessToken: token,
          folderId: options?.folderId !== undefined ? options.folderId : currentFolderId,
          search: options?.search !== undefined ? options.search : activeSearch,
          category: options?.cat !== undefined ? options.cat : category,
          pageToken: options?.pageToken,
        });

        setFiles((prev) => (append ? [...prev, ...result.files] : result.files));
        setNextPageToken(result.nextPageToken);
      } catch (err) {
        if (err instanceof DriveAuthError) {
          clearAccessToken();
          setNeedsAuth(true);
          setError(err.message);
        } else {
          setError(err instanceof Error ? err.message : 'Unable to load Google Drive files.');
        }
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [currentFolderId, activeSearch, category]
  );

  useEffect(() => {
    const unsubscribe = initAuth(
      (authedUser, token) => {
        setUser(authedUser);
        setNeedsAuth(false);
        loadFiles({ tokenOverride: token });
      },
      () => {
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!needsAuth) {
      loadFiles();
    }
  }, [needsAuth, currentFolderId, activeSearch, category, loadFiles]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setNeedsAuth(false);
        await loadFiles({ tokenOverride: result.accessToken });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed. Please try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setFiles([]);
    setNextPageToken(undefined);
    setBreadcrumbs([{ id: null, name: 'My Drive' }]);
    setNeedsAuth(true);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setActiveSearch(searchInput.trim());
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setActiveSearch('');
  };

  const handleOpenFolder = (folder: DriveFile) => {
    setSearchInput('');
    setActiveSearch('');
    setCategory('all');
    setBreadcrumbs((prev) => [...prev, { id: folder.id, name: folder.name }]);
  };

  const handleBreadcrumbClick = (index: number) => {
    setSearchInput('');
    setActiveSearch('');
    setBreadcrumbs((prev) => prev.slice(0, index + 1));
  };

  const handleCategoryChange = (nextCategory: DriveCategory) => {
    setCategory(nextCategory);
    if (nextCategory !== 'all') {
      setBreadcrumbs([{ id: null, name: 'My Drive' }]);
    }
  };

  const handleStreamAudio = async (file: DriveFile) => {
    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }

    setLoadingFileId(file.id);
    setError(null);
    try {
      const blobUrl = await fetchDriveFileBlobUrl(file.id, token);
      onSelectAudio({ id: file.id, name: file.name, url: blobUrl });
      showNotice(`Loaded "${file.name}" into the Mad Noize audio player.`);
    } catch (err) {
      if (err instanceof DriveAuthError) {
        clearAccessToken();
        setNeedsAuth(true);
      }
      setError(err instanceof Error ? err.message : 'Could not stream audio file.');
    } finally {
      setLoadingFileId(null);
    }
  };

  const handleStreamVideo = async (file: DriveFile) => {
    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }

    setLoadingFileId(file.id);
    setError(null);
    try {
      const blobUrl = await fetchDriveFileBlobUrl(file.id, token);
      onSelectVideo({ id: file.id, name: file.name, url: blobUrl });
      showNotice(`Loaded "${file.name}" into the Media Hub player.`);
    } catch (err) {
      if (err instanceof DriveAuthError) {
        clearAccessToken();
        setNeedsAuth(true);
      }
      setError(err instanceof Error ? err.message : 'Could not stream video file.');
    } finally {
      setLoadingFileId(null);
    }
  };

  const handleDownload = async (file: DriveFile) => {
    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }

    setLoadingFileId(file.id);
    setError(null);
    try {
      const blobUrl = await fetchDriveFileBlobUrl(file.id, token);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
    } catch (err) {
      if (err instanceof DriveAuthError) {
        clearAccessToken();
        setNeedsAuth(true);
      }
      setError(err instanceof Error ? err.message : 'Download failed.');
    } finally {
      setLoadingFileId(null);
    }
  };

  const handleUploadChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    e.target.value = '';

    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }

    setIsUploading(true);
    setError(null);
    try {
      await uploadDriveFile({
        file: selectedFile,
        parentId: currentFolderId,
        accessToken: token,
      });
      showNotice(`Uploaded "${selectedFile.name}" to Google Drive.`);
      await loadFiles({ tokenOverride: token });
    } catch (err) {
      if (err instanceof DriveAuthError) {
        clearAccessToken();
        setNeedsAuth(true);
      }
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleCreateFolder = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newFolderName.trim();
    if (!trimmed) return;

    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }

    setIsMutating(true);
    setError(null);
    try {
      await createDriveFolder({
        name: trimmed,
        parentId: currentFolderId,
        accessToken: token,
      });
      setNewFolderName('');
      setShowNewFolderModal(false);
      showNotice(`Created folder "${trimmed}".`);
      await loadFiles({ tokenOverride: token });
    } catch (err) {
      if (err instanceof DriveAuthError) {
        clearAccessToken();
        setNeedsAuth(true);
      }
      setError(err instanceof Error ? err.message : 'Failed to create folder.');
    } finally {
      setIsMutating(false);
    }
  };

  const handleRequestRename = (e: FormEvent) => {
    e.preventDefault();
    if (!renameTarget) return;
    const trimmed = renameInput.trim();
    if (!trimmed || trimmed === renameTarget.name) {
      setRenameTarget(null);
      return;
    }
    const target = renameTarget;
    setRenameTarget(null);
    setConfirmAction({ type: 'rename', file: target, newName: trimmed });
  };

  const handleConfirmMutation = async () => {
    if (!confirmAction) return;
    const token = await getAccessToken();
    if (!token) {
      setConfirmAction(null);
      setNeedsAuth(true);
      return;
    }

    setIsMutating(true);
    setError(null);
    try {
      if (confirmAction.type === 'delete') {
        await deleteDriveFile({
          fileId: confirmAction.file.id,
          accessToken: token,
        });
        showNotice(`Deleted "${confirmAction.file.name}" from Google Drive.`);
      } else if (confirmAction.type === 'rename') {
        await renameDriveFile({
          fileId: confirmAction.file.id,
          newName: confirmAction.newName,
          accessToken: token,
        });
        showNotice(`Renamed "${confirmAction.file.name}" to "${confirmAction.newName}".`);
      }
      setConfirmAction(null);
      await loadFiles({ tokenOverride: token });
    } catch (err) {
      if (err instanceof DriveAuthError) {
        clearAccessToken();
        setNeedsAuth(true);
      }
      setError(err instanceof Error ? err.message : 'Operation failed.');
    } finally {
      setIsMutating(false);
    }
  };

  const renderFileIcon = (file: DriveFile) => {
    if (isFolder(file)) return <Folder className="w-5 h-5 text-gold" />;
    if (isAudioFile(file)) return <Music className="w-5 h-5 text-gold" />;
    if (isVideoFile(file)) return <Video className="w-5 h-5 text-amber-400" />;
    if (isImageFile(file)) return <ImageIcon className="w-5 h-5 text-emerald-400" />;
    return <FileText className="w-5 h-5 text-gray-400" />;
  };

  return (
    <section id="drive" className="w-full max-w-7xl px-4 py-24">
      <div className="flex items-center gap-4 mb-6">
        <div className="h-[1px] flex-1 bg-dark-border" />
        <h2 className="text-3xl md:text-4xl font-bold uppercase tracking-widest text-gold text-center">
          Studio Drive Vault
        </h2>
        <div className="h-[1px] flex-1 bg-dark-border" />
      </div>

      <p className="text-gray-400 max-w-2xl mx-auto text-center mb-12">
        Connect Google Drive to browse masters, beats, and video cuts—stream audio straight into the site player, preview videos in Media Hub, or upload new sessions.
      </p>

      <div className="rounded-2xl bg-dark-card border border-dark-border overflow-hidden shadow-2xl">
        {needsAuth ? (
          <div className="py-16 px-6 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-black border border-gold/20 flex items-center justify-center mb-6 text-gold shadow-lg shadow-gold/5">
              <HardDrive className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold tracking-tight mb-2">
              Connect Your Google Drive
            </h3>
            <p className="text-gray-400 text-sm max-w-md mb-8 leading-relaxed">
              Sign in with Google to access your Mad Noize audio tracks, Tha Coop videos, and studio folders directly inside the app.
            </p>

            {error && (
              <div className="mb-6 max-w-md w-full px-4 py-3 rounded-xl bg-red-950/50 border border-red-800/60 text-red-200 text-sm">
                {error}
              </div>
            )}

            {/* Official Google Sign-In Material Button Style */}
            <button
              type="button"
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="inline-flex items-center justify-center gap-3 h-11 px-5 rounded-full bg-white hover:bg-gray-50 active:bg-gray-100 text-[#1f1f1f] border border-[#747775] font-medium text-sm tracking-normal shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span className="w-5 h-5 flex items-center justify-center shrink-0">
                <svg
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 48 48"
                  className="w-5 h-5 block"
                >
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                  <path fill="none" d="M0 0h48v48H0z" />
                </svg>
              </span>
              <span>{isLoggingIn ? 'Signing in...' : 'Sign in with Google'}</span>
            </button>
          </div>
        ) : (
          <div>
            {/* Top Bar: Account + Primary Actions */}
            <div className="p-4 md:p-6 border-b border-dark-border flex flex-col md:flex-row md:items-center justify-between gap-4 bg-black/40">
              <div className="flex items-center gap-3">
                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName ?? 'Google account'}
                    className="w-9 h-9 rounded-full border border-gold/40"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-gold/20 border border-gold/40 flex items-center justify-center text-gold font-bold text-sm">
                    {(user?.displayName ?? user?.email ?? 'G')[0].toUpperCase()}
                  </div>
                )}
                <div className="text-left">
                  <div className="text-sm font-semibold text-white">
                    {user?.displayName ?? 'Google Drive Connected'}
                  </div>
                  <div className="text-xs text-gray-400">{user?.email}</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={handleUploadChange}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gold text-black text-xs font-bold uppercase tracking-wider hover:bg-gold/90 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isUploading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  {isUploading ? 'Uploading...' : 'Upload File'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowNewFolderModal(true)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-black border border-dark-border hover:border-gold/50 text-xs font-semibold uppercase tracking-wider text-gray-200 transition-colors cursor-pointer"
                >
                  <FolderPlus className="w-4 h-4 text-gold" />
                  New Folder
                </button>

                <button
                  type="button"
                  onClick={() => loadFiles()}
                  disabled={isLoading}
                  title="Refresh files"
                  className="p-2 rounded-lg bg-black border border-dark-border hover:border-gold/50 text-gray-300 hover:text-gold transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-black border border-dark-border hover:border-red-500/50 text-xs text-gray-400 hover:text-red-300 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>

            {/* Search & Category Controls */}
            <div className="p-4 md:px-6 border-b border-dark-border flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {CATEGORIES.map((item) => {
                  const active = category === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleCategoryChange(item.id)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                        active
                          ? 'bg-gold/15 text-gold border border-gold/40'
                          : 'bg-black/40 text-gray-400 border border-dark-border hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full lg:w-80">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search Drive (e.g. BO$$LADY)..."
                    className="w-full pl-9 pr-8 py-2 rounded-lg bg-black border border-dark-border focus:border-gold/60 focus:outline-none text-sm text-white placeholder:text-gray-600"
                  />
                  {(searchInput || activeSearch) && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-lg bg-black border border-dark-border hover:border-gold/50 text-xs font-semibold uppercase tracking-wider text-gold cursor-pointer"
                >
                  Search
                </button>
              </form>
            </div>

            {/* Breadcrumbs */}
            {category === 'all' && !activeSearch && (
              <div className="px-4 md:px-6 py-2.5 border-b border-dark-border bg-black/20 flex items-center flex-wrap gap-1 text-xs text-gray-400">
                {breadcrumbs.map((crumb, idx) => (
                  <div key={`${crumb.id ?? 'root'}-${idx}`} className="flex items-center gap-1">
                    {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-gray-600" />}
                    <button
                      type="button"
                      onClick={() => handleBreadcrumbClick(idx)}
                      className={`px-1.5 py-0.5 rounded hover:text-gold transition-colors cursor-pointer ${
                        idx === breadcrumbs.length - 1 ? 'text-gold font-semibold' : ''
                      }`}
                    >
                      {crumb.name}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Notices / Errors */}
            {error && (
              <div className="mx-4 md:mx-6 mt-4 px-4 py-3 rounded-xl bg-red-950/50 border border-red-800/60 text-red-200 text-sm flex items-center justify-between gap-3">
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => setError(null)}
                  className="text-red-300 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {notice && (
              <div className="mx-4 md:mx-6 mt-4 px-4 py-3 rounded-xl bg-gold/10 border border-gold/30 text-gold text-sm flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{notice}</span>
              </div>
            )}

            {/* File List */}
            <div className="divide-y divide-dark-border min-h-[280px]">
              {isLoading ? (
                <div className="py-20 flex flex-col items-center justify-center gap-3 text-gray-400">
                  <Loader2 className="w-7 h-7 text-gold animate-spin" />
                  <span className="text-sm">Loading Google Drive files...</span>
                </div>
              ) : files.length === 0 ? (
                <div className="py-20 flex flex-col items-center justify-center gap-2 text-gray-500 px-4 text-center">
                  <Folder className="w-10 h-10 text-gray-700 mb-1" />
                  <p className="text-sm font-medium text-gray-300">No matching files found</p>
                  <p className="text-xs text-gray-500">
                    Try another folder, filter, or upload a new file directly to Drive.
                  </p>
                </div>
              ) : (
                files.map((file) => {
                  const folder = isFolder(file);
                  const audio = isAudioFile(file);
                  const video = isVideoFile(file);
                  const isBusy = loadingFileId === file.id;
                  const isActiveAudio = activeAudioId === file.id;
                  const isActiveVideo = activeVideoId === file.id;

                  return (
                    <div
                      key={file.id}
                      className="px-4 md:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        <div className="w-10 h-10 rounded-lg bg-black border border-dark-border flex items-center justify-center shrink-0">
                          {renderFileIcon(file)}
                        </div>
                        <div className="min-w-0 flex-1 text-left">
                          {folder ? (
                            <button
                              type="button"
                              onClick={() => handleOpenFolder(file)}
                              className="text-sm font-semibold text-white hover:text-gold transition-colors truncate block max-w-full text-left cursor-pointer"
                            >
                              {file.name}
                            </button>
                          ) : (
                            <div className="text-sm font-medium text-white truncate">
                              {file.name}
                            </div>
                          )}
                          <div className="text-xs text-gray-500 flex items-center gap-3 mt-0.5">
                            <span>{folder ? 'Folder' : formatFileSize(file.size)}</span>
                            {file.modifiedTime && (
                              <span>
                                {new Date(file.modifiedTime).toLocaleDateString()}
                              </span>
                            )}
                            {isActiveAudio && (
                              <span className="text-gold font-semibold">Playing in Site Player</span>
                            )}
                            {isActiveVideo && (
                              <span className="text-gold font-semibold">Loaded in Media Hub</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 flex-wrap">
                        {audio && (
                          <button
                            type="button"
                            onClick={() => handleStreamAudio(file)}
                            disabled={isBusy}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 ${
                              isActiveAudio
                                ? 'bg-gold text-black'
                                : 'bg-gold/15 text-gold border border-gold/40 hover:bg-gold hover:text-black'
                            }`}
                          >
                            {isBusy ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Play className="w-3.5 h-3.5 fill-current" />
                            )}
                            {isActiveAudio ? 'Active Track' : 'Play Track'}
                          </button>
                        )}

                        {video && (
                          <button
                            type="button"
                            onClick={() => handleStreamVideo(file)}
                            disabled={isBusy}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 ${
                              isActiveVideo
                                ? 'bg-gold text-black'
                                : 'bg-gold/15 text-gold border border-gold/40 hover:bg-gold hover:text-black'
                            }`}
                          >
                            {isBusy ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Play className="w-3.5 h-3.5 fill-current" />
                            )}
                            {isActiveVideo ? 'In Media Hub' : 'Play Video'}
                          </button>
                        )}

                        {!folder && !file.mimeType.startsWith('application/vnd.google-apps.') && (
                          <button
                            type="button"
                            onClick={() => handleDownload(file)}
                            disabled={isBusy}
                            title="Download file"
                            className="p-2 rounded-lg bg-black border border-dark-border hover:border-gold/50 text-gray-400 hover:text-gold transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {file.webViewLink && (
                          <a
                            href={file.webViewLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open in Google Drive"
                            className="p-2 rounded-lg bg-black border border-dark-border hover:border-gold/50 text-gray-400 hover:text-gold transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setRenameTarget(file);
                            setRenameInput(file.name);
                          }}
                          title="Rename"
                          className="p-2 rounded-lg bg-black border border-dark-border hover:border-gold/50 text-gray-400 hover:text-white transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setConfirmAction({ type: 'delete', file })}
                          title="Delete"
                          className="p-2 rounded-lg bg-black border border-dark-border hover:border-red-500/50 text-gray-400 hover:text-red-400 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {nextPageToken && (
              <div className="p-4 border-t border-dark-border flex justify-center">
                <button
                  type="button"
                  onClick={() => loadFiles({ pageToken: nextPageToken, append: true })}
                  disabled={isLoadingMore}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-black border border-dark-border hover:border-gold/50 text-xs font-semibold uppercase tracking-wider text-gold cursor-pointer disabled:opacity-50"
                >
                  {isLoadingMore && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Load More Files
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* New Folder Modal */}
      <AnimatePresence>
        {showNewFolderModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md rounded-2xl bg-dark-card border border-dark-border p-6 shadow-2xl"
            >
              <h3 className="text-lg font-bold mb-1">Create New Folder</h3>
              <p className="text-xs text-gray-400 mb-4">
                Creates a new folder inside{' '}
                <span className="text-gold">{breadcrumbs[breadcrumbs.length - 1]?.name}</span>.
              </p>
              <form onSubmit={handleCreateFolder} className="space-y-4">
                <input
                  type="text"
                  autoFocus
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="Folder name (e.g. Studio Masters)"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-dark-border focus:border-gold/60 focus:outline-none text-sm text-white"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowNewFolderModal(false);
                      setNewFolderName('');
                    }}
                    className="px-4 py-2 rounded-lg bg-black border border-dark-border text-xs font-semibold uppercase tracking-wider text-gray-300 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!newFolderName.trim() || isMutating}
                    className="px-4 py-2 rounded-lg bg-gold text-black text-xs font-bold uppercase tracking-wider hover:bg-gold/90 cursor-pointer disabled:opacity-50"
                  >
                    {isMutating ? 'Creating...' : 'Create Folder'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rename Input Modal (leads to explicit confirmation dialog) */}
      <AnimatePresence>
        {renameTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md rounded-2xl bg-dark-card border border-dark-border p-6 shadow-2xl"
            >
              <h3 className="text-lg font-bold mb-1">Rename File</h3>
              <p className="text-xs text-gray-400 mb-4 truncate">
                Current name: <span className="text-white">{renameTarget.name}</span>
              </p>
              <form onSubmit={handleRequestRename} className="space-y-4">
                <input
                  type="text"
                  autoFocus
                  value={renameInput}
                  onChange={(e) => setRenameInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-black border border-dark-border focus:border-gold/60 focus:outline-none text-sm text-white"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setRenameTarget(null)}
                    className="px-4 py-2 rounded-lg bg-black border border-dark-border text-xs font-semibold uppercase tracking-wider text-gray-300 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!renameInput.trim() || renameInput.trim() === renameTarget.name}
                    className="px-4 py-2 rounded-lg bg-gold text-black text-xs font-bold uppercase tracking-wider hover:bg-gold/90 cursor-pointer disabled:opacity-50"
                  >
                    Continue
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mandatory Confirmation Dialog for Mutating / Destructive Operations */}
      <AnimatePresence>
        {confirmAction && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md rounded-2xl bg-dark-card border border-dark-border p-6 shadow-2xl"
            >
              <div className="flex items-start gap-3 mb-4">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    confirmAction.type === 'delete'
                      ? 'bg-red-950/70 text-red-400 border border-red-800/60'
                      : 'bg-gold/15 text-gold border border-gold/40'
                  }`}
                >
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">
                    {confirmAction.type === 'delete'
                      ? 'Confirm Permanent Delete'
                      : 'Confirm Rename in Google Drive'}
                  </h3>
                  <p className="text-sm text-gray-400 mt-1 leading-relaxed">
                    {confirmAction.type === 'delete' ? (
                      <>
                        Are you sure you want to permanently delete{' '}
                        <span className="text-white font-semibold">
                          "{confirmAction.file.name}"
                        </span>{' '}
                        from your Google Drive? This action cannot be undone.
                      </>
                    ) : (
                      <>
                        Rename{' '}
                        <span className="text-white font-semibold">
                          "{confirmAction.file.name}"
                        </span>{' '}
                        to{' '}
                        <span className="text-gold font-semibold">
                          "{confirmAction.newName}"
                        </span>{' '}
                        in Google Drive?
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-2 mt-6">
                <button
                  type="button"
                  onClick={() => setConfirmAction(null)}
                  disabled={isMutating}
                  className="px-4 py-2 rounded-lg bg-black border border-dark-border text-xs font-semibold uppercase tracking-wider text-gray-300 hover:text-white cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmMutation}
                  disabled={isMutating}
                  className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50 ${
                    confirmAction.type === 'delete'
                      ? 'bg-red-600 hover:bg-red-500 text-white'
                      : 'bg-gold hover:bg-gold/90 text-black'
                  }`}
                >
                  {isMutating
                    ? 'Processing...'
                    : confirmAction.type === 'delete'
                      ? 'Delete Permanently'
                      : 'Confirm Rename'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
