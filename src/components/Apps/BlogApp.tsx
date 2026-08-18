'use client';

import React, { useState, useEffect } from 'react';
import { FileNode } from '@/lib/os/fileSystem';
import { ArrowLeft, BookOpen, Clock, FileText, Sparkles, Tag } from 'lucide-react';

interface BlogArticle {
  fileName: string;
  title: string;
  preview: string;
  content: string;
  readTime: string;
}

interface BlogAppProps {
  vfs?: FileNode;
  initialArticle?: string;
  onSelectArticle?: (fileName: string) => void;
}

export function BlogApp({ vfs, initialArticle }: BlogAppProps) {
  const [articles, setArticles] = useState<BlogArticle[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<BlogArticle | null>(null);

  // Dynamically parse all articles from the virtual root blog/ directory
  useEffect(() => {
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

        // Extract title from the first heading (# Title) or use cleaned filename
        let title = fileName.replace(/\.(md|txt)$/, '').replace(/_/g, ' ');
        for (const line of lines) {
          if (line.startsWith('# ')) {
            title = line.replace(/^#\s+/, '');
            break;
          }
        }

        // Extract preview snippet (first line that is not a heading)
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

        // Calculate approximate reading time (200 words per minute)
        const wordCount = rawContent.trim().split(/\s+/).length;
        const minutes = Math.max(1, Math.ceil(wordCount / 180));
        const readTime = `${minutes} min read`;

        loadedArticles.push({
          fileName,
          title,
          preview,
          content: rawContent,
          readTime
        });
      }
    }

    setArticles(loadedArticles);

    // If an initial article was requested (e.g. read pascal.md), open it directly
    if (initialArticle) {
      const match = loadedArticles.find(
        a => a.fileName === initialArticle || a.fileName.startsWith(initialArticle) || a.fileName.replace(/\.(md|txt)$/, '') === initialArticle
      );
      if (match) {
        setSelectedArticle(match);
      }
    }
  }, [vfs, initialArticle]);

  // Handle opening an article
  const handleOpen = (article: BlogArticle) => {
    setSelectedArticle(article);
  };

  // Handle going back to list
  const handleBack = () => {
    setSelectedArticle(null);
  };

  // -------------------------------------------------------------
  // VIEW 1: SINGLE ARTICLE READER
  // -------------------------------------------------------------
  if (selectedArticle) {
    return (
      <div className="h-full flex flex-col bg-[#050505] text-gray-200 font-mono select-text overflow-hidden">
        {/* Top Action Bar */}
        <div className="border-b border-terminal-green/30 bg-black/80 px-4 py-2.5 flex items-center justify-between gap-3 shrink-0">
          <button
            onClick={handleBack}
            className="flex items-center gap-1.5 px-3 py-1 bg-black text-terminal-amber border border-terminal-amber/50 rounded hover:bg-terminal-amber hover:text-black font-bold text-xs transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>← Back to All Articles</span>
          </button>

          <div className="flex items-center gap-3 text-xs text-gray-400">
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
              <span className="text-[10px] sm:text-xs text-terminal-amber px-2 py-0.5 border border-terminal-amber/40 bg-terminal-amber/10 rounded font-semibold">
                AUTHOR: TRAN TIEN DAT
              </span>
            </div>

            <div className="text-gray-200 leading-relaxed text-xs sm:text-sm font-mono whitespace-pre-wrap selection:bg-terminal-green/30 selection:text-white">
              {selectedArticle.content}
            </div>
          </div>

          <div className="pt-2 pb-6 flex justify-between items-center text-xs text-gray-400 border-t border-terminal-green/20">
            <span>End of article • Thank you for reading</span>
            <button
              onClick={handleBack}
              className="text-terminal-amber hover:underline font-bold"
            >
              Back to list ↑
            </button>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW 2: BLOG LIST / DIRECTORY FEED
  // -------------------------------------------------------------
  return (
    <div className="h-full flex flex-col bg-[#050505] text-gray-200 font-mono select-text overflow-hidden">
      {/* Header Banner */}
      <div className="border-b border-terminal-green/30 bg-black/90 p-4 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-terminal-green animate-pulse" />
            <h2 className="text-sm sm:text-base font-bold text-terminal-green uppercase tracking-wider">
              Blog 
            </h2>
          </div>
          <span className="text-xs px-2 py-0.5 border border-terminal-amber/50 text-terminal-amber bg-terminal-amber/10 rounded font-bold">
            {articles.length} {articles.length === 1 ? 'Article' : 'Articles'} Found
          </span>
        </div>
        <p className="text-xs text-gray-400">
          Stories, personal quirks, and reflections dynamically loaded from <code className="text-emerald-300">src/virtual_root/blog/</code>.
        </p>
      </div>

      {/* Articles Feed */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
        {articles.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-terminal-green/30 rounded p-6">
            <p className="text-terminal-amber text-sm font-bold mb-1">No articles found in blog/ directory</p>
            <p className="text-xs text-gray-400">Add .md files to src/virtual_root/blog/ and refresh!</p>
          </div>
        ) : (
          articles.map((article, idx) => (
            <div
              key={article.fileName}
              onClick={() => handleOpen(article)}
              className="group border border-terminal-green/30 hover:border-terminal-amber bg-black/60 hover:bg-black/90 p-4 sm:p-5 rounded-md cursor-pointer transition-all duration-150 shadow-[0_0_8px_rgba(0,255,65,0.04)] hover:shadow-[0_0_15px_rgba(255,176,0,0.15)] flex flex-col justify-between gap-3"
            >
              <div>
                {/* Header line with index & tags */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="text-terminal-amber font-bold">[{idx + 1}]</span>
                    <span className="text-emerald-300 font-mono font-semibold flex items-center gap-1">
                      <Tag className="w-3 h-3 text-terminal-green" />
                      {article.fileName}
                    </span>
                  </div>
                  <span className="text-gray-400 flex items-center gap-1 text-[10px]">
                    <Clock className="w-3 h-3 text-terminal-amber" />
                    {article.readTime}
                  </span>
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
          <span>Interactive Markdown Viewer</span>
        </span>
        <span>Type <code className="text-terminal-amber font-bold">&apos;help&apos;</code> in terminal for commands</span>
      </div>
    </div>
  );
}

export default BlogApp;
