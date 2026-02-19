import React, { useCallback, useState } from 'react';
import { Upload, FileText, CheckCircle2 } from 'lucide-react';

interface FileUploadZoneProps {
  label: string;
  accept: string;
  description: string;
  onFileLoaded: (file: File) => void;
  isLoading?: boolean;
  isLoaded?: boolean;
  fileInfo?: string;
}

export const FileUploadZone: React.FC<FileUploadZoneProps> = ({
  label, accept, description, onFileLoaded, isLoading, isLoaded, fileInfo,
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onFileLoaded(file);
  }, [onFileLoaded]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileLoaded(file);
  }, [onFileLoaded]);

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`
        relative flex flex-col items-center justify-center gap-3 p-8 rounded-lg border-2 border-dashed transition-all cursor-pointer
        ${isDragging ? 'border-primary bg-primary/5 scale-[1.01]' : isLoaded ? 'border-accent bg-accent/5' : 'border-border hover:border-primary/50 hover:bg-muted/50'}
        ${isLoading ? 'animate-pulse-soft pointer-events-none' : ''}
      `}
    >
      <input
        type="file"
        accept={accept}
        onChange={handleChange}
        className="absolute inset-0 opacity-0 cursor-pointer"
        disabled={isLoading}
      />
      {isLoaded ? (
        <CheckCircle2 className="h-10 w-10 text-accent" />
      ) : isLoading ? (
        <Upload className="h-10 w-10 text-muted-foreground animate-bounce" />
      ) : (
        <FileText className="h-10 w-10 text-muted-foreground" />
      )}
      <div className="text-center">
        <p className="font-medium text-sm">{label}</p>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
        {fileInfo && <p className="text-xs font-mono text-accent mt-2">{fileInfo}</p>}
      </div>
    </div>
  );
};
