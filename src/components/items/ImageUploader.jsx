import { useId, useRef, useState } from 'react';
import { ImagePlus, Trash2, UploadCloud } from 'lucide-react';

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];

export function ImageUploader({ value, onChange, error: externalError }) {
  const inputId = useId();
  const inputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleFile = (file) => {
    setLocalError('');
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setLocalError('Please upload a JPG, PNG, WebP, or SVG image.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setLocalError('Image must be 5 MB or smaller.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      onChange({
        file,
        previewUrl: String(reader.result),
        fileName: file.name,
        fileSize: file.size,
      });
    };
    reader.readAsDataURL(file);
  };

  const errorMessage = localError || externalError;

  return (
    <div>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-semibold text-[#14243A]">
        Photograph Upload
      </label>
      <p className="mb-2 text-xs text-[#64748B]">
        Clear photos improve future visual matching accuracy. Accepted: JPG, PNG, WebP (max 5 MB).
      </p>

      {value?.previewUrl ? (
        <div className="relative overflow-hidden rounded-2xl border border-[#E5EAF0] bg-[#F7F9FC] p-3">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <img
              src={value.previewUrl}
              alt="Uploaded item preview"
              className="h-36 w-full rounded-xl border border-[#E5EAF0] bg-white object-cover sm:w-48"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[#14243A]">
                {value.fileName || 'Item photograph'}
              </p>
              {value.fileSize && (
                <p className="mt-1 text-xs text-[#64748B]">
                  {(value.fileSize / 1024).toFixed(1)} KB ready for submission
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5EAF0] bg-white px-3 py-1.5 text-xs font-semibold text-[#14243A] hover:border-[#0E9F6E] hover:text-[#0E9F6E]"
                >
                  <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  Replace Photo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChange(null);
                    if (inputRef.current) inputRef.current.value = '';
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
            dragActive
              ? 'border-[#0E9F6E] bg-[#DDF7EC]/40'
              : 'border-[#E5EAF0] bg-[#F7F9FC] hover:border-[#0E9F6E]/50'
          }`}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#0E9F6E] shadow-xs">
            <UploadCloud className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mt-3 text-sm font-semibold text-[#14243A]">
            Drag and drop a photo here, or browse from device
          </p>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-3 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#14243A] border border-[#E5EAF0] shadow-xs hover:border-[#0E9F6E] hover:text-[#0E9F6E]"
          >
            Choose Photograph
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/svg+xml"
        className="visually-hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {errorMessage && (
        <p role="alert" className="mt-2 text-xs font-medium text-rose-600">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
