import fs from 'fs';
import path from 'path';
import { FileNode } from './fileSystem';

/**
 * Recursively scans the physical `src/virtual_root` folder on disk
 * and constructs the FileNode tree for the terminal OS.
 */
export function scanVirtualRoot(dirPath?: string): FileNode {
  const rootPath = dirPath || path.join(process.cwd(), 'src', 'virtual_root');

  function scanDir(currentPath: string, nodeName: string): FileNode {
    if (!fs.existsSync(currentPath)) {
      return { name: nodeName, type: 'dir', children: {} };
    }

    const entries = fs.readdirSync(currentPath, { withFileTypes: true });
    const children: Record<string, FileNode> = {};

    for (const entry of entries) {
      const fullPath = path.join(currentPath, entry.name);

      if (entry.isDirectory()) {
        children[entry.name] = scanDir(fullPath, entry.name);
      } else if (entry.isFile()) {
        const content = fs.readFileSync(fullPath, 'utf-8');

        children[entry.name] = {
          name: entry.name,
          type: 'file',
          content
        };
      }
    }

    return {
      name: nodeName,
      type: 'dir',
      children
    };
  }

  return scanDir(rootPath, '~');
}

export function getVirtualRootFS(): FileNode {
  try {
    return scanVirtualRoot();
  } catch (err) {
    console.error('Error scanning virtual_root:', err);
    return { name: '~', type: 'dir', children: {} };
  }
}
