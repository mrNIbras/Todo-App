import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Upload, FileJson, AlertCircle } from 'lucide-react';

interface ImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (jsonString: string) => boolean;
}

export function ImportDialog({ open, onOpenChange, onImport }: ImportDialogProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ tasks: number; labels: number } | null>(null);
  const [jsonContent, setJsonContent] = useState<string | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setError(null);
    setPreview(null);
    setJsonContent(null);

    if (!file) return;

    if (!file.name.endsWith('.json')) {
      setError('Please select a JSON file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const data = JSON.parse(content);

        if (!data.tasks || !Array.isArray(data.tasks)) {
          setError('Invalid file format: missing tasks array');
          return;
        }

        setPreview({
          tasks: data.tasks.length,
          labels: data.labels?.length || 0,
        });
        setJsonContent(content);
      } catch (err) {
        setError('Failed to parse JSON file');
      }
    };
    reader.readAsText(file);
  };

  const handleImport = () => {
    if (!jsonContent) return;

    const success = onImport(jsonContent);
    if (success) {
      onOpenChange(false);
      resetState();
    } else {
      setError('Failed to import tasks');
    }
  };

  const resetState = () => {
    setError(null);
    setPreview(null);
    setJsonContent(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        onOpenChange(open);
        if (!open) resetState();
      }}
    >
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Import Tasks
          </DialogTitle>
          <DialogDescription>
            Import tasks from a previously exported JSON file. This will replace all existing tasks.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileSelect}
            className="hidden"
            id="file-import"
          />

          <label
            htmlFor="file-import"
            className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent/50 transition-colors"
          >
            <FileJson className="h-8 w-8 text-muted-foreground mb-2" />
            <span className="text-sm text-muted-foreground">
              Click to select a JSON file
            </span>
          </label>

          {error && (
            <div className="mt-4 flex items-center gap-2 text-destructive text-sm">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}

          {preview && (
            <div className="mt-4 p-3 bg-accent/50 rounded-lg">
              <p className="text-sm font-medium">File preview:</p>
              <ul className="mt-1 text-sm text-muted-foreground">
                <li>• {preview.tasks} tasks</li>
                <li>• {preview.labels} labels</li>
              </ul>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleImport} disabled={!jsonContent}>
            Import
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
