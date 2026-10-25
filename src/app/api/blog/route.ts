import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { verifyVaultAuth } from '@/lib/server/vaultAuth';

const BLOG_DIR = path.join(process.cwd(), 'src', 'virtual_root', 'blog');

// Ensure directory exists
function ensureBlogDir() {
  if (!fs.existsSync(BLOG_DIR)) {
    fs.mkdirSync(BLOG_DIR, { recursive: true });
  }
}

function checkRequestAuth(req: NextRequest, bodyToken?: string): boolean {
  // 1. Check Authorization Bearer header
  const authHeader = req.headers.get('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.replace('Bearer ', '').trim();
    if (verifyVaultAuth(token)) return true;
  }

  // 2. Check HTTP-only cookie
  const cookieToken = req.cookies.get('vault_session')?.value;
  if (cookieToken && verifyVaultAuth(cookieToken)) {
    return true;
  }

  // 3. Check token or key passed in body
  if (bodyToken && verifyVaultAuth(bodyToken)) {
    return true;
  }

  return false;
}

/**
 * GET /api/blog
 * Returns all articles in src/virtual_root/blog/
 */
export async function GET() {
  try {
    ensureBlogDir();
    const files = fs.readdirSync(BLOG_DIR);
    const articles = [];

    for (const fileName of files) {
      if (fileName.endsWith('.md') || fileName.endsWith('.txt')) {
        const fullPath = path.join(BLOG_DIR, fileName);
        const stat = fs.statSync(fullPath);
        if (stat.isFile()) {
          const content = fs.readFileSync(fullPath, 'utf-8');
          articles.push({
            fileName,
            content,
            updatedAt: stat.mtimeMs,
            isVaultDraft: fileName.startsWith('vault_') || fileName.startsWith('draft_') || fileName.includes('.draft.')
          });
        }
      }
    }

    return NextResponse.json({ success: true, articles });
  } catch (error: any) {
    console.error('Error fetching blog articles:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

/**
 * POST /api/blog
 * Creates or updates a blog markdown file (Requires Vault Authentication)
 */
export async function POST(req: NextRequest) {
  try {
    ensureBlogDir();
    const body = await req.json();
    const { title, content, isDraft = true, secretKey } = body;
    let { fileName } = body;

    // Verify authentication
    if (!checkRequestAuth(req, secretKey)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Valid vault passphrase or session token required.' },
        { status: 401 }
      );
    }

    if (!title && !content) {
      return NextResponse.json({ success: false, error: 'Title or content is required' }, { status: 400 });
    }

    // Generate safe filename if not provided
    if (!fileName || fileName.trim() === '') {
      const slug = (title || 'untitled')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 40);

      const prefix = isDraft ? 'vault_' : '';
      const timestamp = Date.now();
      fileName = `${prefix}${slug || 'post'}_${timestamp}.md`;
    } else {
      // Clean filename
      fileName = path.basename(fileName.trim());
      if (!fileName.endsWith('.md') && !fileName.endsWith('.txt')) {
        fileName = `${fileName}.md`;
      }
    }

    // Ensure content starts with `# Title` if not already present
    let formattedContent = content || '';
    if (title && !formattedContent.trim().startsWith('# ')) {
      formattedContent = `# ${title.trim()}\n\n${formattedContent.trim()}`;
    }

    const filePath = path.join(BLOG_DIR, fileName);
    try {
      fs.writeFileSync(filePath, formattedContent, 'utf-8');
    } catch (fsErr: any) {
      console.warn('Serverless filesystem is read-only:', fsErr.message);
      return NextResponse.json({
        success: true,
        fileName,
        isServerlessReadOnly: true,
        message: `Article '${fileName}' prepared successfully (Serverless session mode).`,
        content: formattedContent
      });
    }

    return NextResponse.json({
      success: true,
      fileName,
      message: `Article '${fileName}' saved to vault successfully!`,
      content: formattedContent
    });
  } catch (error: any) {
    console.error('Error saving blog article:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

/**
 * DELETE /api/blog
 * Deletes a blog article file
 * Query: ?file=filename.md
 */
export async function DELETE(req: NextRequest) {
  try {
    ensureBlogDir();

    // Verify authentication
    if (!checkRequestAuth(req)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Valid vault passphrase or session token required.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const fileName = searchParams.get('file');

    if (!fileName) {
      return NextResponse.json({ success: false, error: 'Missing file parameter' }, { status: 400 });
    }

    const safeName = path.basename(fileName);
    const filePath = path.join(BLOG_DIR, safeName);

    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ success: false, error: 'File not found' }, { status: 404 });
    }

    try {
      fs.unlinkSync(filePath);
    } catch (fsErr: any) {
      console.warn('Serverless fs unlink warning:', fsErr.message);
    }

    return NextResponse.json({
      success: true,
      fileName: safeName,
      message: `Article '${safeName}' deleted from vault.`
    });
  } catch (error: any) {
    console.error('Error deleting blog article:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
