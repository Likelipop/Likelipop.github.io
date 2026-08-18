export type FileType = 'file' | 'dir' | 'executable';

export interface FileNode {
  name: string;
  type: FileType;
  content?: string;
  children?: Record<string, FileNode>;
  executablePath?: string;
}

export const fallbackFileSystem: FileNode = {
  name: '~',
  type: 'dir',
  children: {}
};

export function resolvePath(cwd: string[], path: string, rootFS?: FileNode): string[] | null {
  if (path === '/') return [];
  
  const targetPath = path.startsWith('/') ? [] : [...cwd];
  const parts = path.split('/').filter(p => p !== '' && p !== '.');

  for (const part of parts) {
    if (part === '..') {
      if (targetPath.length > 0) targetPath.pop();
    } else {
      targetPath.push(part);
    }
  }

  let currentNode = rootFS || fallbackFileSystem;
  for (const part of targetPath) {
    if (currentNode.type !== 'dir' || !currentNode.children || !currentNode.children[part]) {
      return null;
    }
    currentNode = currentNode.children[part];
  }

  return targetPath;
}

export function getNodeAtPath(path: string[], rootFS?: FileNode): FileNode | null {
  let currentNode = rootFS || fallbackFileSystem;
  for (const part of path) {
    if (currentNode.type !== 'dir' || !currentNode.children || !currentNode.children[part]) {
      return null;
    }
    currentNode = currentNode.children[part];
  }
  return currentNode;
}
