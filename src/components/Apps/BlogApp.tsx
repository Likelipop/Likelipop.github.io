'use client';

import React, { useState, useEffect } from 'react';
import { FileNode } from '@/lib/os/fileSystem';
import { 
  ArrowLeft, BookOpen, Clock, FileText, Sparkles, Tag, 
  Lock, Unlock, Plus, Edit3, Trash2, Save, Eye, Check, AlertCircle, Download
} from 'lucide-react';

export interface BlogArticle {
  fileName: string;
  title: string;
  preview: string;
  content: string;
  readTime: string;
  isVaultDraft?: boolean;
}

interface BlogAppProps {
  vfs?: FileNode;
  initialArticle?: string;
  initialVaultUnlocked?: boolean;
  initialVaultKey?: string;
  onSelectArticle?: (fileName: string) => void;
}

export function BlogApp({ 
  vfs, 
  initialArticle, 
  initialVaultUnlocked = false, 
  initialVaultKey = '' 
}: BlogAppProps) {
  const [articles, setArticles] = useState<BlogArticle[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<BlogArticle | null>(null);

  // --- Vault & CMS States ---
  const [isVaultUnlocked, setIsVaultUnlocked] = useState<boolean>(initialVaultUnlocked);
  const [vaultKey, setVaultKey] = useState<string>(initialVaultKey);

  // Editor States
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editorOriginalFileName, setEditorOriginalFileName] = useState<string>('');
  const [editorFileName, setEditorFileName] = useState<string>('');
  const [editorTitle, setEditorTitle] = useState<string>('');
  const [editorContent, setEditorContent] = useState<string>('');
  const [editorIsDraft, setEditorIsDraft] = useState<boolean>(true);
  const [editorPreviewMode, setEditorPreviewMode] = useState<'split' | 'edit' | 'preview'>('split');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');

  // Load articles from VFS and disk API
  const refreshArticles = async () => {
    try {
      // 1. Fetch live articles from API
      const res = await fetch('/api/blog');
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.articles)) {
          const apiArticles: BlogArticle[] = data.articles.map((item: any) => {
            const rawContent = item.content || '';
            const lines = rawContent.split('\n').map((l: string) => l.trim()).filter(Boolean);

            let title = item.fileName.replace(/\.(md|txt)$/, '').replace(/_/g, ' ');
            for (const line of lines) {
              if (line.startsWith('# ')) {
                title = line.replace(/^#\s+/, '');
                break;
              }
            }

            let preview = '';
            for (const line of lines) {
              if (!line.startsWith('#') && !line.startsWith('---') && line.length > 20) {
                preview = line.slice(0, 160) + (line.length > 160 ? '...' : '');
                break;
              }
            }
            if (!preview && lines.length > 1) {
              preview = lines[1].slice(0, 140) + '...';
            }

            const wordCount = rawContent.trim().split(/\s+/).length;
            const minutes = Math.max(1, Math.ceil(wordCount / 180));

            return {
              fileName: item.fileName,
              title,
              preview,
              content: rawContent,
              readTime: `${minutes} min read`,
              isVaultDraft: item.isVaultDraft
            };
          });

          if (apiArticles.length > 0) {
            setArticles(apiArticles);
            return;
          }
        }
      }
    } catch (err) {
      console.warn('API fetch failed, falling back to VFS:', err);
    }

    // 2. Fallback to VFS
    const blogDir = vfs?.children?.['blog'];
    if (!blogDir || !blogDir.children) {
      setArticles([]);
      return;
    }

    const loadedArticles: BlogArticle[] = [];
    for (const [fileName, node] of Object.entries(blogDir.children)) {
      if (node.type === 'file' && node.content) {
        const rawContent = node.content;
        const lines = rawContent.split('\n').map(l => l.trim()).filter(Boolean);

        let title = fileName.replace(/\.(md|txt)$/, '').replace(/_/g, ' ');
        for (const line of lines) {
          if (line.startsWith('# ')) {
            title = line.replace(/^#\s+/, '');
            break;
          }
        }

        let preview = '';
        for (const line of lines) {
          if (!line.startsWith('#') && !line.startsWith('---') && line.length > 20) {
            preview = line.slice(0, 160) + (line.length > 160 ? '...' : '');
            break;
          }
        }
        if (!preview && lines.length > 1) {
          preview = lines[1].slice(0, 140) + '...';
        }

        const wordCount = rawContent.trim().split(/\s+/).length;
        const minutes = Math.max(1, Math.ceil(wordCount / 180));

        loadedArticles.push({
          fileName,
          title,
          preview,
          content: rawContent,
          readTime: `${minutes} min read`,
          isVaultDraft: fileName.startsWith('vault_') || fileName.startsWith('draft_')
        });
      }
    }

    setArticles(loadedArticles);
  };

  useEffect(() => {
    refreshArticles();
    if (initialVaultUnlocked) {
      setIsVaultUnlocked(true);
    }
  }, [vfs, initialVaultUnlocked]);

  useEffect(() => {
    if (initialArticle && articles.length > 0) {
      const match = articles.find(
        a => a.fileName === initialArticle || a.fileName.startsWith(initialArticle) || a.fileName.replace(/\.(md|txt)$/, '') === initialArticle
      );
      if (match) {
        setSelectedArticle(match);
      }
    }
  }, [initialArticle, articles]);

  // Open New Article Editor
  const handleNewArticle = () => {
    setEditorOriginalFileName('');
    setEditorFileName(`vault_note_${Date.now().toString().slice(-4)}.md`);
    setEditorTitle('');
    setEditorContent('# New Vault Entry\n\nWrite your thoughts, reflections, or technical notes here...\n\n- Point 1\n- Point 2\n\n```python\n# Code snippet\nprint("Hello from Vault!")\n```\n');
    setEditorIsDraft(true);
    setIsEditing(true);
    setSelectedArticle(null);
    setSaveStatus('idle');
  };

  // Open Edit Existing Article
  const handleEditArticle = (article: BlogArticle, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditorOriginalFileName(article.fileName);
    setEditorFileName(article.fileName);
    setEditorTitle(article.title);
    setEditorContent(article.content);
    setEditorIsDraft(Boolean(article.isVaultDraft));
    setIsEditing(true);
    setSelectedArticle(null);
    setSaveStatus('idle');
  };

  // Export Markdown File
  const handleDownloadMarkdown = () => {
    let finalFileName = editorFileName.trim() || 'article.md';
    if (!finalFileName.endsWith('.md') && !finalFileName.endsWith('.txt')) {
      finalFileName = `${finalFileName}.md`;
    }
    const blob = new Blob([editorContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = finalFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Save Article Action
  const handleSaveArticle = async () => {
    if (!editorTitle.trim() && !editorContent.trim()) {
      setStatusMessage('Please enter a title or content.');
      setSaveStatus('error');
      return;
    }

    setSaveStatus('saving');
    setStatusMessage('Saving to vault storage...');

    try {
      let finalFileName = editorFileName.trim();
      if (!finalFileName) {
        const slug = (editorTitle || 'note')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_+|_+$/g, '')
          .slice(0, 30);
        const prefix = editorIsDraft ? 'vault_' : '';
        finalFileName = `${prefix}${slug || 'post'}_${Date.now()}.md`;
      } else {
        if (!finalFileName.endsWith('.md') && !finalFileName.endsWith('.txt')) {
          finalFileName = `${finalFileName}.md`;
        }
      }

      let formattedContent = editorContent;
      if (editorTitle && !formattedContent.trim().startsWith('# ')) {
        formattedContent = `# ${editorTitle.trim()}\n\n${formattedContent.trim()}`;
      }

      try {
        const res = await fetch('/api/blog', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${vaultKey}`
          },
          body: JSON.stringify({
            fileName: finalFileName,
            title: editorTitle,
            content: formattedContent,
            isDraft: editorIsDraft,
            secretKey: vaultKey
          })
        });

        const data = await res.json();
        if (data.success && data.content) {
          formattedContent = data.content;
        }
      } catch (apiErr: any) {
        console.warn('Backend /api/blog unavailable, updating session state:', apiErr);
      }

      // Update local article list immediately so user sees the post
      const wordCount = formattedContent.trim().split(/\s+/).length;
      const minutes = Math.max(1, Math.ceil(wordCount / 180));
      const newArticle: BlogArticle = {
        fileName: finalFileName,
        title: editorTitle.trim() || finalFileName.replace(/\.(md|txt)$/, '').replace(/_/g, ' '),
        preview: formattedContent.split('\n').filter(l => l.trim() && !l.startsWith('#'))[0]?.slice(0, 160) || 'New article...',
        content: formattedContent,
        readTime: `${minutes} min read`,
        isVaultDraft: editorIsDraft
      };

      setArticles(prev => {
        const existingIdx = prev.findIndex(a => a.fileName === finalFileName);
        if (existingIdx >= 0) {
          const updated = [...prev];
          updated[existingIdx] = newArticle;
          return updated;
        }
        return [newArticle, ...prev];
      });

      setSaveStatus('saved');
      setStatusMessage(`Saved '${finalFileName}' successfully!`);
      setTimeout(() => {
        setIsEditing(false);
        setSaveStatus('idle');
      }, 1000);
    } catch (err: any) {
      setSaveStatus('error');
      setStatusMessage(err.message || 'Network error saving article.');
    }
  };

  // Delete Article Action
  const handleDeleteArticle = async (fileName: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!confirm(`Are you sure you want to delete '${fileName}' from the vault?`)) return;

    try {
      await fetch(`/api/blog?file=${encodeURIComponent(fileName)}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${vaultKey}`
        }
      });
    } catch (err: any) {
      console.warn('Backend delete error, removing locally:', err);
    }

    setArticles(prev => prev.filter(a => a.fileName !== fileName));
    if (selectedArticle?.fileName === fileName) {
      setSelectedArticle(null);
    }
  };

  // -------------------------------------------------------------
  // VIEW 1: MARKDOWN EDITOR / CMS (VAULT STUDIO)
  // -------------------------------------------------------------
  if (isEditing) {
    return (
      <div className="h-full flex flex-col bg-[#050505] text-gray-200 font-mono select-text overflow-hidden">
        {/* Top Editor Header */}
        <div className="border-b border-terminal-green/30 bg-black/90 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditing(false)}
              className="flex items-center gap-1.5 px-3 py-1 bg-black text-gray-400 border border-slate-700 rounded hover:text-white hover:border-slate-500 font-bold text-xs transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>

            <span className="text-terminal-amber font-bold text-xs flex items-center gap-1.5 pl-2 border-l border-slate-800">
              <Edit3 className="w-3.5 h-3.5 text-terminal-green" />
              <span>{editorOriginalFileName ? `Editing: ${editorOriginalFileName}` : 'New Vault Article'}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="hidden sm:flex items-center bg-slate-950 border border-slate-800 rounded p-0.5 text-[11px]">
              <button
                onClick={() => setEditorPreviewMode('edit')}
                className={`px-2 py-0.5 rounded ${editorPreviewMode === 'edit' ? 'bg-terminal-green/20 text-terminal-green font-bold' : 'text-gray-400 hover:text-gray-200'}`}
              >
                Edit
              </button>
              <button
                onClick={() => setEditorPreviewMode('split')}
                className={`px-2 py-0.5 rounded ${editorPreviewMode === 'split' ? 'bg-terminal-green/20 text-terminal-green font-bold' : 'text-gray-400 hover:text-gray-200'}`}
              >
                Split
              </button>
              <button
                onClick={() => setEditorPreviewMode('preview')}
                className={`px-2 py-0.5 rounded ${editorPreviewMode === 'preview' ? 'bg-terminal-green/20 text-terminal-green font-bold' : 'text-gray-400 hover:text-gray-200'}`}
              >
                Preview
              </button>
            </div>

            {/* Download / Export Button */}
            <button
              onClick={handleDownloadMarkdown}
              title="Download Markdown file (.md)"
              className="flex items-center gap-1.5 px-3 py-1 bg-slate-900 hover:bg-slate-800 text-gray-300 hover:text-white font-bold text-xs rounded border border-slate-700 active:scale-95 transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Export .md</span>
            </button>

            {/* Save Button */}
            <button
              onClick={handleSaveArticle}
              disabled={saveStatus === 'saving'}
              className="flex items-center gap-1.5 px-3.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded border border-emerald-400/60 shadow-[0_0_10px_rgba(16,185,129,0.3)] active:scale-95 transition-all cursor-pointer"
            >
              {saveStatus === 'saving' ? (
                <>
                  <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : saveStatus === 'saved' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-white" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Save to Vault</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Metadata Controls */}
        <div className="border-b border-slate-800 bg-slate-950/90 px-4 py-2 flex flex-wrap items-center gap-3 text-xs shrink-0">
          <div className="flex-1 min-w-[200px] flex items-center gap-2">
            <span className="text-gray-400 font-bold shrink-0">Title:</span>
            <input
              type="text"
              value={editorTitle}
              onChange={(e) => setEditorTitle(e.target.value)}
              placeholder="Article Heading (# Title)..."
              className="w-full bg-black/70 border border-slate-700 rounded px-2.5 py-1 text-terminal-green placeholder:text-gray-600 focus:outline-none focus:border-terminal-green text-xs"
            />
          </div>

          <div className="w-48 sm:w-60 flex items-center gap-2">
            <span className="text-gray-400 font-bold shrink-0">File:</span>
            <input
              type="text"
              value={editorFileName}
              onChange={(e) => setEditorFileName(e.target.value)}
              placeholder="vault_name.md"
              className="w-full bg-black/70 border border-slate-700 rounded px-2 py-1 text-emerald-300 placeholder:text-gray-600 focus:outline-none focus:border-emerald-400 text-xs"
            />
          </div>

          <label className="flex items-center gap-1.5 text-gray-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={editorIsDraft}
              onChange={(e) => setEditorIsDraft(e.target.checked)}
              className="accent-terminal-green cursor-pointer"
            />
            <span className="text-[11px] text-amber-300">Gitignored Draft (vault_*)</span>
          </label>
        </div>

        {/* Status Toast Notification */}
        {statusMessage && (
          <div className={`px-4 py-1.5 text-xs font-bold flex items-center gap-2 border-b ${saveStatus === 'saved' ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40' : saveStatus === 'error' ? 'bg-rose-950/80 text-rose-300 border-rose-500/40' : 'bg-slate-900 text-gray-300 border-slate-700'}`}>
            {saveStatus === 'saved' ? <Check className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Editor & Live Preview Workspace */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-800">
          {/* Markdown Input Area */}
          {(editorPreviewMode === 'edit' || editorPreviewMode === 'split') && (
            <div className={`h-full flex flex-col p-4 bg-[#080808] ${editorPreviewMode === 'edit' ? 'col-span-2' : ''}`}>
              <div className="text-[10px] text-gray-500 font-bold mb-2 flex justify-between">
                <span>MARKDOWN SOURCE</span>
                <span>{editorContent.length} chars • {editorContent.trim().split(/\s+/).filter(Boolean).length} words</span>
              </div>
              <textarea
                value={editorContent}
                onChange={(e) => setEditorContent(e.target.value)}
                placeholder="Write your markdown content here..."
                className="flex-1 w-full bg-black/80 border border-slate-800 p-3 rounded text-gray-200 font-mono text-xs sm:text-sm leading-relaxed resize-none focus:outline-none focus:border-terminal-green/60 selection:bg-terminal-green/30"
              />
            </div>
          )}

          {/* Markdown Live Preview Area */}
          {(editorPreviewMode === 'preview' || editorPreviewMode === 'split') && (
            <div className={`h-full overflow-y-auto p-4 sm:p-6 bg-[#050505] ${editorPreviewMode === 'preview' ? 'col-span-2' : ''}`}>
              <div className="text-[10px] text-terminal-amber font-bold mb-3 flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-terminal-green" />
                <span>LIVE PREVIEW RENDERING</span>
              </div>
              <div className="border border-terminal-green/30 bg-black/60 p-4 sm:p-6 rounded shadow-inner">
                {editorTitle && (
                  <h1 className="text-base sm:text-lg font-bold text-terminal-green border-b border-terminal-green/20 pb-2 mb-4">
                    {editorTitle}
                  </h1>
                )}
                <div className="text-gray-200 leading-relaxed text-xs sm:text-sm whitespace-pre-wrap">
                  {editorContent}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW 2: SINGLE ARTICLE READER
  // -------------------------------------------------------------
  if (selectedArticle) {
    return (
      <div className="h-full flex flex-col bg-[#050505] text-gray-200 font-mono select-text overflow-hidden">
        {/* Top Action Bar */}
        <div className="border-b border-terminal-green/30 bg-black/80 px-4 py-2.5 flex items-center justify-between gap-3 shrink-0">
          <button
            onClick={() => setSelectedArticle(null)}
            className="flex items-center gap-1.5 px-3 py-1 bg-black text-terminal-amber border border-terminal-amber/50 rounded hover:bg-terminal-amber hover:text-black font-bold text-xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>← Back to Articles</span>
          </button>

          <div className="flex items-center gap-2 sm:gap-3 text-xs text-gray-400">
            {isVaultUnlocked && (
              <button
                onClick={() => handleEditArticle(selectedArticle)}
                className="flex items-center gap-1 px-2.5 py-1 bg-emerald-950 text-emerald-300 border border-emerald-500/60 rounded hover:bg-emerald-800 font-bold text-xs transition-colors cursor-pointer"
                title="Edit this post in Vault Studio"
              >
                <Edit3 className="w-3 h-3" />
                <span>Edit</span>
              </button>
            )}

            <span className="flex items-center gap-1 text-emerald-400">
              <FileText className="w-3 h-3 text-terminal-green" />
              <span>{selectedArticle.fileName}</span>
            </span>

            <span className="hidden sm:flex items-center gap-1">
              <Clock className="w-3 h-3 text-terminal-amber" />
              <span>{selectedArticle.readTime}</span>
            </span>
          </div>
        </div>

        {/* Article Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-7 space-y-4">
          <div className="border border-terminal-green/40 bg-black/60 p-4 sm:p-6 rounded-md shadow-[0_0_15px_rgba(0,255,65,0.05)]">
            <div className="border-b border-terminal-green/20 pb-3 mb-5 flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-base sm:text-lg font-bold text-terminal-green">
                {selectedArticle.title}
              </h1>
              <div className="flex items-center gap-2">
                {selectedArticle.isVaultDraft && (
                  <span className="text-[10px] text-amber-300 px-2 py-0.5 border border-amber-500/50 bg-amber-950/40 rounded font-bold">
                    VAULT DRAFT
                  </span>
                )}
                <span className="text-[10px] sm:text-xs text-terminal-amber px-2 py-0.5 border border-terminal-amber/40 bg-terminal-amber/10 rounded font-semibold">
                  AUTHOR: TRAN TIEN DAT
                </span>
              </div>
            </div>

            <div className="text-gray-200 leading-relaxed text-xs sm:text-sm font-mono whitespace-pre-wrap selection:bg-terminal-green/30 selection:text-white">
              {selectedArticle.content}
            </div>
          </div>

          <div className="pt-2 pb-6 flex justify-between items-center text-xs text-gray-400 border-t border-terminal-green/20">
            <span>End of article • Thank you for reading</span>
            <button
              onClick={() => setSelectedArticle(null)}
              className="text-terminal-amber hover:underline font-bold cursor-pointer"
            >
              Back to list ↑
            </button>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW 3: BLOG LIST / DIRECTORY FEED + VAULT STUDIO
  // -------------------------------------------------------------
  return (
    <div className="h-full flex flex-col bg-[#050505] text-gray-200 font-mono select-text overflow-hidden relative">
      {/* Header Banner */}
      <div className="border-b border-terminal-green/30 bg-black/90 p-4 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-terminal-green animate-pulse" />
            <h2 className="text-sm sm:text-base font-bold text-terminal-green uppercase tracking-wider">
              Blog &amp; Reflections
            </h2>
          </div>

          {/* Vault Controls */}
          <div className="flex items-center gap-2">
            {isVaultUnlocked && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleNewArticle}
                  className="flex items-center gap-1.5 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded border border-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.35)] active:scale-95 transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ New Article</span>
                </button>

                <button
                  onClick={() => setIsVaultUnlocked(false)}
                  className="flex items-center gap-1 px-2.5 py-1 bg-slate-900 border border-slate-700 text-gray-300 hover:text-white rounded text-xs transition-colors cursor-pointer"
                  title="Lock Vault Authoring Studio"
                >
                  <Lock className="w-3 h-3 text-amber-400" />
                  <span className="hidden sm:inline">Lock Vault</span>
                </button>
              </div>
            )}

            <span className="text-xs px-2 py-0.5 border border-terminal-amber/50 text-terminal-amber bg-terminal-amber/10 rounded font-bold shrink-0">
              {articles.length} {articles.length === 1 ? 'Article' : 'Articles'}
            </span>
          </div>
        </div>

        <p className="text-xs text-gray-400 flex flex-wrap items-center justify-between gap-1">
          <span>Stories and reflections loaded dynamically from <code className="text-emerald-300">src/virtual_root/blog/</code>.</span>
          {isVaultUnlocked && (
            <span className="text-emerald-400 font-bold flex items-center gap-1 text-[11px]">
              <Unlock className="w-3 h-3" />
              <span>Vault Studio Active (Session: Authenticated 🔒)</span>
            </span>
          )}
        </p>
      </div>

      {/* Articles Feed */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
        {articles.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-terminal-green/30 rounded p-6">
            <p className="text-terminal-amber text-sm font-bold mb-1">No articles found in blog/ directory</p>
            <p className="text-xs text-gray-400 mb-3">Add .md files to src/virtual_root/blog/ or create one in the Vault Studio!</p>
            {isVaultUnlocked && (
              <button
                onClick={handleNewArticle}
                className="px-3.5 py-1.5 bg-emerald-600 text-white font-bold text-xs rounded border border-emerald-400"
              >
                + Create First Article
              </button>
            )}
          </div>
        ) : (
          articles.map((article, idx) => (
            <div
              key={article.fileName}
              onClick={() => setSelectedArticle(article)}
              className="group border border-terminal-green/30 hover:border-terminal-amber bg-black/60 hover:bg-black/90 p-4 sm:p-5 rounded-md cursor-pointer transition-all duration-150 shadow-[0_0_8px_rgba(0,255,65,0.04)] hover:shadow-[0_0_15px_rgba(255,176,0,0.15)] flex flex-col justify-between gap-3"
            >
              <div>
                {/* Header line with index, tags & vault actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="text-terminal-amber font-bold">[{idx + 1}]</span>
                    <span className="text-emerald-300 font-mono font-semibold flex items-center gap-1">
                      <Tag className="w-3 h-3 text-terminal-green" />
                      {article.fileName}
                    </span>
                    {article.isVaultDraft && (
                      <span className="text-[10px] text-amber-300 px-1.5 py-0.2 border border-amber-500/50 bg-amber-950/40 rounded font-bold">
                        DRAFT
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-gray-400 flex items-center gap-1 text-[10px]">
                      <Clock className="w-3 h-3 text-terminal-amber" />
                      {article.readTime}
                    </span>

                    {/* Vault quick edit & delete buttons */}
                    {isVaultUnlocked && (
                      <div className="flex items-center gap-1 ml-2">
                        <button
                          onClick={(e) => handleEditArticle(article, e)}
                          className="p-1 text-emerald-400 hover:text-white bg-emerald-950/60 border border-emerald-500/50 rounded transition-colors"
                          title="Edit this post"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={(e) => handleDeleteArticle(article.fileName, e)}
                          className="p-1 text-rose-400 hover:text-white bg-rose-950/60 border border-rose-500/50 rounded transition-colors"
                          title="Delete this post from vault"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Article Title */}
                <h3 className="text-sm sm:text-base font-bold text-gray-100 group-hover:text-terminal-amber transition-colors mb-2">
                  {article.title}
                </h3>

                {/* Excerpt Snippet */}
                <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                  {article.preview}
                </p>
              </div>

              {/* Read button prompt */}
              <div className="pt-2 border-t border-terminal-green/10 flex items-center justify-between text-[11px]">
                <span className="text-gray-500 text-[10px]">Click card to open full markdown</span>
                <span className="text-terminal-green group-hover:text-terminal-amber font-bold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  Read Article →
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer Info */}
      <div className="border-t border-terminal-green/20 bg-black/80 px-4 py-2 text-[11px] text-gray-400 flex items-center justify-between shrink-0">
        <span className="flex items-center gap-1 text-emerald-400">
          <Sparkles className="w-3 h-3 text-terminal-green" />
          <span>Interactive Blog Reader &amp; Markdown Workspace</span>
        </span>
        <span>Type <code className="text-terminal-amber font-bold">&apos;help&apos;</code> in terminal for commands</span>
      </div>
    </div>
  );
}

export default BlogApp;
