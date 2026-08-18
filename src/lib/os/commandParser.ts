import { getNodeAtPath, resolvePath, FileNode } from './fileSystem';

export interface CommandResult {
  output?: string;
  clear?: boolean;
  openSplit?: string; // App ID to open in a split screen
}

export function parseCommand(commandStr: string, cwd: string[], rootFS?: FileNode): CommandResult {
  const parts = commandStr.trim().split(/\s+/);
  if (parts.length === 0 || parts[0] === '') return {};

  const command = parts[0].toLowerCase();
  const args = parts.slice(1);

  switch (command) {
    case 'help':
      return {
        output: `Available commands:
  motive    - Open Motive OS: Projects, Mission & Vision
  blog      - Open Blog Reader & Personal Reflections
  about     - Show brief introduction
  contact   - Show contact channels & links
  play      - Play games (e.g. play --name snake)
  read      - Read blog entries (e.g. read welcome.md)
  ls        - List directory contents
  cd <dir>  - Change directory
  cat <file>- Read a text file
  clear     - Clear the terminal screen`
      };

    case 'clear':
      return { clear: true };

    case 'ls': {
      const targetPathStr = args[0] || '.';
      const targetPath = resolvePath(cwd, targetPathStr, rootFS);
      if (!targetPath) return { output: `ls: cannot access '${targetPathStr}': No such file or directory` };

      const node = getNodeAtPath(targetPath, rootFS);
      if (!node) return { output: `ls: cannot access '${targetPathStr}': No such file or directory` };

      if (node.type === 'file' || node.type === 'executable') {
        return { output: node.name };
      }

      if (node.children) {
        const items = Object.values(node.children).map(child => {
          if (child.type === 'dir') return `<span class="text-blue-400">${child.name}/</span>`;
          if (child.type === 'executable') return `<span class="text-green-400">${child.name}</span>`;
          return child.name;
        });
        return { output: items.join('  ') };
      }
      return { output: '' };
    }

    case 'cd': {
      const targetPathStr = args[0];
      if (!targetPathStr) return { output: '' }; // Do nothing or go home if we wanted

      const targetPath = resolvePath(cwd, targetPathStr, rootFS);
      if (!targetPath) return { output: `cd: ${targetPathStr}: No such file or directory` };

      const node = getNodeAtPath(targetPath, rootFS);
      if (node?.type !== 'dir') return { output: `cd: ${targetPathStr}: Not a directory` };

      return { output: `CWD_CHANGE:${JSON.stringify(targetPath)}` }; // Special marker to be handled by the UI
    }

    case 'cat': {
      if (args.length === 0) return { output: `cat: missing operand` };
      
      const targetPathStr = args[0];
      const targetPath = resolvePath(cwd, targetPathStr, rootFS);
      if (!targetPath) return { output: `cat: ${targetPathStr}: No such file or directory` };

      const node = getNodeAtPath(targetPath, rootFS);
      if (node?.type === 'dir') return { output: `cat: ${targetPathStr}: Is a directory` };
      if (node?.type === 'executable') return { output: `cat: ${targetPathStr}: Cannot view executable` };
      
      return { output: node?.content || '' };
    }

    case 'motive':
    case 'portfolio':
    case 'projects': {
      return {
        output: 'Launching Motive OS App...',
        openSplit: 'motive'
      };
    }

    case 'contact':
    case 'about': {
      const targetPath = resolvePath([], `about/${command === 'contact' ? 'contact.txt' : 'intro.txt'}`, rootFS);
      if (targetPath) {
         const node = getNodeAtPath(targetPath, rootFS);
         return { output: node?.content || '' };
      }
      return { output: 'Error reading file.' };
    }

    case 'play': {
      // Very basic argument parsing
      const nameIndex = args.indexOf('--name');
      let gameName = '';
      if (nameIndex !== -1 && args.length > nameIndex + 1) {
        gameName = args[nameIndex + 1];
      } else if (args.length > 0 && !args[0].startsWith('--')) {
         gameName = args[0];
      }

      if (!gameName) return { output: 'play: missing game name. Example: play --name snake' };

      if (gameName.toLowerCase() === 'snake') {
        return { 
          output: 'Starting Snake...',
          openSplit: 'snake'
        };
      }

      return { output: `play: game '${gameName}' not found.` };
    }

    case 'blog': {
      const blogName = args[0];
      if (blogName) {
        return {
          output: `Opening blog article: ${blogName}...`,
          openSplit: `blog:${blogName}`
        };
      }
      return {
        output: 'Launching Blog Reader App...',
        openSplit: 'blog'
      };
    }

    case 'read': {
      // Similar to play but for blogs
      const blogName = args[0];
      if (!blogName) {
        return {
          output: 'Launching Blog Reader App...',
          openSplit: 'blog'
        };
      }
      
      return {
         output: `Opening ${blogName}...`,
         openSplit: `blog:${blogName}`
      };
    }

    default:
      return { output: `${command}: command not found` };
  }
}
