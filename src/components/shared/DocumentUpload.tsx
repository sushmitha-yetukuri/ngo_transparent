import { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Upload, File, X, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/db/supabase';
import { toast } from 'sonner';

interface DocumentUploadProps {
  onUploadComplete: (url: string) => void;
  accept?: Record<string, string[]>;
  maxSize?: number;
  folder?: string;
}

export default function DocumentUpload({
  onUploadComplete,
  accept = {
    'application/pdf': ['.pdf'],
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/webp': ['.webp'],
  },
  maxSize = 10485760,
  folder = 'documents',
}: DocumentUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);

  const compressImage = async (file: File): Promise<File> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = document.createElement('img') as HTMLImageElement;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          const maxDimension = 1920;
          if (width > height && width > maxDimension) {
            height = (height * maxDimension) / width;
            width = maxDimension;
          } else if (height > maxDimension) {
            width = (width * maxDimension) / height;
            height = maxDimension;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);

          canvas.toBlob(
            (blob) => {
              if (blob) {
                const fileName = file.name.replace(/\.[^/.]+$/, '.webp');
                const compressedFile = new (window as any).File([blob], fileName, {
                  type: 'image/webp',
                  lastModified: Date.now(),
                }) as File;
                resolve(compressedFile);
              } else {
                resolve(file);
              }
            },
            'image/webp',
            0.8
          );
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  };

  const uploadFile = async (file: File) => {
    try {
      setUploading(true);
      setProgress(10);

      let fileToUpload = file;

      if (file.type.startsWith('image/') && file.size > 1048576) {
        toast.info('Compressing image...');
        fileToUpload = await compressImage(file);
        setProgress(30);
      }

      const user = (await supabase.auth.getUser()).data.user;
      if (!user) {
        throw new Error('User not authenticated');
      }

      const fileName = `${user.id}/${folder}/${Date.now()}_${fileToUpload.name.replace(/[^a-zA-Z0-9.]/g, '_')}`;

      setProgress(50);

      const { data, error } = await supabase.storage
        .from('app-9op2p3o5hfy9_ngo_documents')
        .upload(fileName, fileToUpload, {
          cacheControl: '3600',
          upsert: false,
        });

      if (error) throw error;

      setProgress(80);

      const { data: urlData } = supabase.storage
        .from('app-9op2p3o5hfy9_ngo_documents')
        .getPublicUrl(data.path);

      setProgress(100);
      setUploadedFile(fileToUpload.name);

      toast.success('File uploaded successfully!');
      onUploadComplete(urlData.publicUrl);
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(error.message || 'Failed to upload file');
    } finally {
      setUploading(false);
      setTimeout(() => {
        setProgress(0);
        setUploadedFile(null);
      }, 2000);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept,
    maxSize,
    multiple: false,
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        uploadFile(acceptedFiles[0]);
      }
    },
    onDropRejected: (fileRejections) => {
      const error = fileRejections[0]?.errors[0];
      if (error?.code === 'file-too-large') {
        toast.error('File is too large. Maximum size is 10MB.');
      } else if (error?.code === 'file-invalid-type') {
        toast.error('Invalid file type. Please upload PDF or image files.');
      } else {
        toast.error('Failed to upload file.');
      }
    },
  });

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragActive
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-primary/50'
        } ${uploading ? 'pointer-events-none opacity-50' : ''}`}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-2">
          {uploadedFile ? (
            <>
              <CheckCircle2 className="h-12 w-12 text-success" />
              <p className="text-sm font-medium">{uploadedFile}</p>
              <p className="text-xs text-muted-foreground">Upload complete!</p>
            </>
          ) : uploading ? (
            <>
              <Upload className="h-12 w-12 text-muted-foreground animate-pulse" />
              <p className="text-sm font-medium">Uploading...</p>
              <Progress value={progress} className="w-full max-w-xs mt-2" />
            </>
          ) : (
            <>
              <Upload className="h-12 w-12 text-muted-foreground" />
              <p className="text-sm font-medium">
                {isDragActive ? 'Drop file here' : 'Drag & drop or click to upload'}
              </p>
              <p className="text-xs text-muted-foreground">
                PDF, JPG, PNG, WEBP (max 10MB)
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
