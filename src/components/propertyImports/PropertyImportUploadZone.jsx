import { useRef, useState } from 'react';
import { FileSpreadsheet, Upload } from 'lucide-react';
import { ACCEPTED_IMPORT_EXTENSIONS, validateImportFile } from '../../utils/propertyImportDisplay';

export default function PropertyImportUploadZone({
  isUploading,
  onUpload,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFile = async (file) => {
    if (!file) {
      return;
    }

    const validationError = validateImportFile(file);
    if (validationError) {
      setLocalError(validationError);
      setSelectedFile(null);
      return;
    }

    setLocalError(null);
    setSelectedFile(file);

    try {
      await onUpload(file);
      setSelectedFile(null);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    } catch {
      // Parent handles toast/errors.
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);

    if (isUploading) {
      return;
    }

    const file = event.dataTransfer.files[0] ?? null;
    void handleFile(file);
  };

  return (
    <div className="space-y-3">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!isUploading) {
            setIsDragging(true);
          }
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
          isDragging
            ? 'border-primary-500 bg-primary-50'
            : 'border-neutral-300 bg-neutral-50 hover:border-primary-400 hover:bg-primary-50/40'
        } ${isUploading ? 'opacity-60 pointer-events-none' : ''}`}
      >
        <div className="mx-auto w-12 h-12 rounded-full bg-white border border-neutral-200 flex items-center justify-center mb-3">
          <Upload className="w-6 h-6 text-primary-600" />
        </div>
        <p className="text-sm font-medium text-neutral-800">Drag &amp; drop your file here</p>
        <p className="text-xs text-neutral-500 mt-1">or browse from your computer</p>
        <p className="text-xs text-neutral-400 mt-2">
          Accepted: {ACCEPTED_IMPORT_EXTENSIONS.join(', ')}
        </p>

        <button
          type="button"
          disabled={isUploading}
          onClick={() => inputRef.current?.click()}
          className="btn-primary mt-4 text-sm disabled:opacity-60"
        >
          {isUploading ? 'Uploading...' : 'Browse File'}
        </button>

        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          className="hidden"
          onChange={(event) => void handleFile(event.target.files?.[0] ?? null)}
        />
      </div>

      {selectedFile && (
        <div className="flex items-center gap-3 rounded-lg border border-neutral-200 bg-white px-4 py-3 text-sm">
          <FileSpreadsheet className="w-5 h-5 text-primary-600 flex-shrink-0" />
          <div className="min-w-0">
            <p className="font-medium text-neutral-800 truncate">{selectedFile.name}</p>
            <p className="text-xs text-neutral-500">
              {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>
        </div>
      )}

      {localError && (
        <div className="rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-700">
          {localError}
        </div>
      )}
    </div>
  );
}
