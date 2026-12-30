import { useEffect, useMemo, useRef, useState } from 'react';
import { ImagePlus, X, Trash2 } from 'lucide-react';

interface PhotoUploadFieldProps {
  files: File[];
  onChange: (files: File[]) => void;
  maxFiles?: number;
}

export function PhotoUploadField({
  files,
  onChange,
  maxFiles = 5,
}: PhotoUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const previews = useMemo(
    () =>
      files.map((file) => ({
        file,
        url: URL.createObjectURL(file),
      })),
    [files]
  );

  useEffect(() => {
    return () => {
      previews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [previews]);

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const validImages = Array.from(incoming).filter((f) => f.type.startsWith('image/'));
    if (validImages.length === 0) return;

    const merged = [...files, ...validImages].slice(0, maxFiles);
    onChange(merged);
  };

  const removeAt = (index: number) => {
    onChange(files.filter((_, i) => i !== index));
  };

  const clearAll = () => {
    onChange([]);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          addFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={`group relative cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed p-6 text-center transition-all duration-200 ${
          isDragging
            ? 'border-blue-500 bg-blue-50/80 shadow-inner'
            : 'border-slate-300 bg-gradient-to-br from-slate-50/90 via-white to-blue-50/40 hover:border-blue-400 hover:bg-blue-50/30'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = '';
          }}
        />

        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/20 transition-transform duration-200 group-hover:scale-105">
          <ImagePlus className="h-5 w-5" />
        </div>

        <p className="mt-3 text-sm font-semibold text-slate-800">
          Tërhiq fotot këtu ose kliko për t’i zgjedhur
        </p>
        <p className="mt-1 text-xs text-slate-500">
          PNG, JPG, WEBP · Maksimumi {maxFiles} foto ({files.length}/{maxFiles} zgjedhur)
        </p>
      </div>

      {previews.length > 0 && (
        <div className="animate-fade-up space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">
              Parashikimi i fotove
            </span>
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Fshiji të gjitha
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {previews.map(({ file, url }, index) => (
              <div
                key={`${file.name}-${file.size}-${index}`}
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-xs"
              >
                <img
                  src={url}
                  alt={file.name}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                {index === 0 && (
                  <span className="absolute bottom-2 left-2 rounded-full bg-slate-900/75 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                    Kryesore
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => removeAt(index)}
                  aria-label={`Hiq ${file.name}`}
                  className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-slate-900/70 text-white opacity-90 transition hover:bg-rose-600 sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}