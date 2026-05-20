import React, { useState, useEffect, useCallback } from 'react';
import { listDirectory, DirListing } from '../services/api';

interface Props {
  onSelect: (path: string) => void;
  onClose: () => void;
}

export const FolderBrowserModal: React.FC<Props> = ({ onSelect, onClose }) => {
  const [listing, setListing] = useState<DirListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPath, setCurrentPath] = useState('');

  const navigate = useCallback(async (path: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await listDirectory(path);
      setListing(data);
      setCurrentPath(path);
    } catch (err: unknown) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { navigate(''); }, [navigate]);

  const handleDirClick = (dirName: string) => {
    const sep = currentPath.includes('/') ? '/' : '\\';
    const next = currentPath
      ? currentPath.replace(/[/\\]+$/, '') + sep + dirName
      : dirName;
    navigate(next);
  };

  const handleDriveClick = (drive: string) => navigate(drive);

  const handleBack = () => {
    if (listing?.parent !== null && listing?.parent !== undefined) {
      navigate(listing.parent);
    }
  };

  // Breadcrumb: split by \ or /
  const crumbs = currentPath
    ? currentPath.replace(/[/\\]+$/, '').split(/[/\\]/).filter(Boolean)
    : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-lg shadow-2xl flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-700 shrink-0">
          <h2 className="font-semibold text-white text-base">Browse for Folder</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors text-xl leading-none">✕</button>
        </div>

        {/* Breadcrumb / path bar */}
        <div className="px-5 py-3 border-b border-gray-800 shrink-0">
          {currentPath ? (
            <div className="flex items-center gap-1 text-sm flex-wrap">
              <button
                onClick={() => navigate('')}
                className="text-blue-400 hover:text-blue-300 transition-colors"
              >
                Drives
              </button>
              {crumbs.map((crumb, i) => {
                const pathUpTo = currentPath
                  .replace(/[/\\]+$/, '')
                  .split(/[/\\]/)
                  .filter(Boolean)
                  .slice(0, i + 1)
                  .join('\\');
                const isLast = i === crumbs.length - 1;
                return (
                  <React.Fragment key={i}>
                    <span className="text-gray-600">›</span>
                    {isLast ? (
                      <span className="text-white font-medium">{crumb}</span>
                    ) : (
                      <button
                        onClick={() => navigate(pathUpTo)}
                        className="text-blue-400 hover:text-blue-300 transition-colors"
                      >
                        {crumb}
                      </button>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          ) : (
            <span className="text-sm text-gray-400">Select a drive to start</span>
          )}
        </div>

        {/* Directory listing */}
        <div className="flex-1 overflow-y-auto px-3 py-2 min-h-0">
          {loading && (
            <div className="flex items-center justify-center py-10 gap-2 text-gray-400 text-sm">
              <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
              Loading...
            </div>
          )}

          {error && (
            <div className="text-red-400 text-sm px-2 py-4">{error}</div>
          )}

          {!loading && !error && listing && (
            <>
              {/* Back row */}
              {listing.parent !== null && (
                <button
                  onClick={handleBack}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors text-sm"
                >
                  <span className="text-base">↩</span>
                  <span>.. (go up)</span>
                </button>
              )}

              {/* Drives */}
              {listing.drives?.map((drive) => (
                <button
                  key={drive}
                  onClick={() => handleDriveClick(drive)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-800 text-white transition-colors text-sm"
                >
                  <span className="text-base">💾</span>
                  <span className="font-mono">{drive}</span>
                </button>
              ))}

              {/* Subdirectories */}
              {listing.dirs.map((dir) => (
                <button
                  key={dir}
                  onClick={() => handleDirClick(dir)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-800 text-white transition-colors text-sm group"
                >
                  <span className="text-base group-hover:scale-110 transition-transform">📁</span>
                  <span className="flex-1 text-left truncate">{dir}</span>
                  <span className="text-gray-600 text-xs opacity-0 group-hover:opacity-100">›</span>
                </button>
              ))}

              {!listing.drives?.length && listing.dirs.length === 0 && (
                <p className="text-center text-gray-500 text-sm py-8">No subfolders found</p>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-700 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-gray-500 truncate font-mono flex-1">
              {currentPath || 'No folder selected'}
            </p>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white text-sm transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => currentPath && onSelect(currentPath)}
                disabled={!currentPath}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Select Folder
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
