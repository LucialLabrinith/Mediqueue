import React, { useState } from 'react';
import { Code2, Download, Copy, Check, FileCode, FolderGit2, Sparkles, CheckCircle2 } from 'lucide-react';
import JSZip from 'jszip';
import { SPRING_BOOT_PROJECT_FILES, SpringCodeFile } from '../../data/springBootCodebase';

interface SpringBootExporterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SpringBootExporterModal: React.FC<SpringBootExporterModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [selectedFile, setSelectedFile] = useState<SpringCodeFile>(SPRING_BOOT_PROJECT_FILES[0]);
  const [isCopied, setIsCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isOpen) return null;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 1500);
  };

  const handleDownloadZip = async () => {
    setIsDownloading(true);
    try {
      const zip = new JSZip();
      const rootFolder = zip.folder('mediqueue-backend');

      SPRING_BOOT_PROJECT_FILES.forEach((f) => {
        rootFolder?.file(f.path, f.content);
      });

      // Add a README.md for the Java backend
      rootFolder?.file(
        'README.md',
        `# MediQueue Backend - Spring Boot 3 & Hibernate 6

Smart Hospital Appointment, Admission, Pharmacy & Billing Management System.

## Architecture Highlights
- **Spring Boot 3.3.3** with Java 17+
- **Spring Data JPA & Hibernate 6** with PostgreSQL
- **Concurrency Locking**: Serializable isolation prevents double-booking for doctor appointment slots and hospital beds.
- **Relational Integrity**: Automated billing aggregation, pharmacy stock deduction, and patient lifecycle synchronization.

## How to Run
1. Configure PostgreSQL database in \`src/main/resources/application.yml\`
2. Build with Maven:
   \`\`\`bash
   mvn clean install
   \`\`\`
3. Run the application:
   \`\`\`bash
   mvn spring-boot:run
   \`\`\`
`
      );

      const content = await zip.generateAsync({ type: 'blob' });
      const url = window.URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'mediqueue-spring-boot-backend.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to generate zip', err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-5xl w-full h-[88vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white text-base">
                  Spring Boot &amp; Hibernate Architecture
                </h3>
                <span className="text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full">
                  Java 17 • Maven • Spring Data JPA
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Production-grade Java backend source code matching the MediQueue hospital domain model
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-download-spring-zip"
              onClick={handleDownloadZip}
              disabled={isDownloading}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {downloadSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  <span>Downloaded!</span>
                </>
              ) : isDownloading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Packaging .ZIP...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Download Spring Boot (.ZIP)</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Workspace Body: Left File Tree, Right Code Preview */}
        <div className="flex-1 flex overflow-hidden">
          {/* File Tree Sidebar */}
          <div className="w-72 bg-slate-950 border-r border-slate-800 flex flex-col">
            <div className="p-3 border-b border-slate-800 flex items-center gap-2 text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
              <FolderGit2 className="w-4 h-4 text-indigo-400" />
              <span>Project Structure</span>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {SPRING_BOOT_PROJECT_FILES.map((file) => {
                const isSelected = selectedFile.path === file.path;
                return (
                  <button
                    key={file.path}
                    onClick={() => setSelectedFile(file)}
                    className={`w-full text-left p-2 rounded-lg font-mono text-xs flex items-center justify-between transition-colors ${
                      isSelected
                        ? 'bg-indigo-600/30 text-indigo-200 border border-indigo-500/40'
                        : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileCode className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span className="truncate">{file.name}</span>
                    </div>
                    <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 shrink-0">
                      {file.category}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Code Viewer Panel */}
          <div className="flex-1 bg-slate-900 flex flex-col overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-mono text-xs font-bold text-slate-200 block">
                  {selectedFile.path}
                </span>
                <span className="text-[11px] text-slate-400">{selectedFile.description}</span>
              </div>

              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1.5 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-xs font-mono transition-colors"
              >
                {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{isCopied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="flex-1 overflow-auto p-4 bg-slate-950 font-mono text-xs text-slate-300 leading-relaxed">
              <pre className="text-emerald-300 font-mono whitespace-pre">{selectedFile.content}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
