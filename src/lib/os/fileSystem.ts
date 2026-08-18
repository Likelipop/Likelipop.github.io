export type FileType = 'file' | 'dir' | 'executable';

export interface FileNode {
  name: string;
  type: FileType;
  content?: string;
  children?: Record<string, FileNode>;
  executablePath?: string;
}

export const fileSystem: FileNode = {
  name: '~',
  type: 'dir',
  children: {
    about: {
      name: 'about',
      type: 'dir',
      children: {
        'intro.txt': {
          name: 'intro.txt',
          type: 'file',
          content: [
            "Tran Tien Dat",
            "Data Science undergraduate @ University of Science, VNU-HCM (GPA: 3.51/4.0)",
            "",
            "Core focus: AI / LLM Agents (LangGraph), Model Fine-tuning (PyTorch, LoRA, ViT),",
            "and constructing reliable Data Pipelines (Databricks, Dagster, ChromaDB) that power real-time AI solutions.",
            "",
            "Type 'motive' to launch the interactive Projects & Vision App.",
            "Type 'help' to see all available commands."
          ].join('\n')
        },
        'education.txt': {
          name: 'education.txt',
          type: 'file',
          content: [
            "University of Science, VNU-HCM (2022 – Present)",
            "  Bachelor of Data Science and Computational Mathematics",
            "  GPA: 3.51 / 4.0",
            "  Relevant Coursework: NLP, Statistical Analysis, Machine Learning, Pattern Recognition",
            "",
            "Ben Tre High School for the Gifted (2019 – 2022)",
            "  Specialized Program in Informatics"
          ].join('\n')
        },
        'contact.txt': {
          name: 'contact.txt',
          type: 'file',
          content: [
            "Phone: (+84) 343 959 856",
            "Email: verylikelipop@gmail.com",
            "GitHub: https://github.com/Likelipop",
            "LinkedIn: https://www.linkedin.com/in/dat-tran-5aa0613ab",
            "Portfolio: https://likelipop-github-io.vercel.app",
            "Live App: https://www.readques.app"
          ].join('\n')
        }
      }
    },
    projects: {
      name: 'projects',
      type: 'dir',
      children: {
        'readques.txt': {
          name: 'readques.txt',
          type: 'file',
          content: [
            "ReadQues — AI Agent-Powered News Platform",
            "Live Demo: https://www.readques.app",
            "Stack: LangGraph, Django, ChromaDB, MongoDB, BM25, Docker, DigitalOcean",
            "",
            "• Developed an AI-powered platform that empowers users to advance reading comprehension while reading news.",
            "• Built an automated ETL pipeline with hybrid search (BM25 + ChromaDB vector search).",
            "• Designed LangGraph multi-agent workflows for document summarization, phrase simplification, and quiz generation.",
            "• Deployed to production using Docker, Gunicorn, and Nginx on DigitalOcean."
          ].join('\n')
        },
        'fake_news_nlp.txt': {
          name: 'fake_news_nlp.txt',
          type: 'file',
          content: [
            "Fake News Detection with Transformer Variants",
            "Course Project — Natural Language Processing",
            "Stack: PyTorch, HuggingFace, LoRA, BERT, XLM-RoBERTa",
            "",
            "• Text classification across ~79,000 English news articles to detect misinformation.",
            "• Fine-tuned BERT and XLM-RoBERTa with custom classification heads in PyTorch.",
            "• Benchmarked full fine-tuning against parameter-efficient LoRA adapters.",
            "• Achieved 93% F1-score with XLM-RoBERTa (best overall) and 92% with BERT; LoRA cut training time by ~2-3x."
          ].join('\n')
        },
        'fruit_ranking_vit.txt': {
          name: 'fruit_ranking_vit.txt',
          type: 'file',
          content: [
            "Fruit Ranking based on Visual Permutation",
            "Computer Vision & MLOps Project",
            "Stack: Python, PyTorch, Vision Transformer (ViT), OpenCV, Quantization",
            "",
            "• Re-implemented DeepPermNet architecture with a Vision Transformer (ViT) backbone.",
            "• Improved representation learning and model performance on visual permutation ranking.",
            "• Applied post-training quantization to reduce model footprint and accelerate edge inference."
          ].join('\n')
        },
        'book_recommendation.txt': {
          name: 'book_recommendation.txt',
          type: 'file',
          content: [
            "Book Recommendation System & Pipeline",
            "Data Engineering & ML Pipelines",
            "Stack: Databricks Serverless, Dagster, Streamlit, Docker, ETL Pipelines",
            "",
            "• Engineered scalable ETL pipelines and automated asset sensors using Databricks Serverless & Dagster.",
            "• Structured clean feature and metadata pipelines to feed recommendation algorithms.",
            "• Deployed the recommendation engine as a Dockerized Streamlit app for real-time inference."
          ].join('\n')
        },
        'ecommerce_pipeline.txt': {
          name: 'ecommerce_pipeline.txt',
          type: 'file',
          content: [
            "Brazilian E-Commerce Analytics Pipeline",
            "Database Systems & Data Foundations",
            "Stack: PostgreSQL, SQL, Python, Olist Dataset",
            "",
            "• Constructed a relational data pipeline over the Olist Brazilian E-Commerce dataset.",
            "• Developed optimized SQL workflows for data integration and downstream analytics."
          ].join('\n')
        }
      }
    },
    apps: {
      name: 'apps',
      type: 'dir',
      children: {
        'motive.exe': {
          name: 'motive.exe',
          type: 'executable',
          executablePath: 'motive'
        }
      }
    },
    games: {
      name: 'games',
      type: 'dir',
      children: {
        'snake.exe': {
          name: 'snake.exe',
          type: 'executable',
          executablePath: 'games/snake'
        }
      }
    }
  }
};

export function resolvePath(cwd: string[], path: string): string[] | null {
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

  let currentNode = fileSystem;
  for (const part of targetPath) {
    if (currentNode.type !== 'dir' || !currentNode.children || !currentNode.children[part]) {
      return null;
    }
    currentNode = currentNode.children[part];
  }

  return targetPath;
}

export function getNodeAtPath(path: string[]): FileNode | null {
  let currentNode = fileSystem;
  for (const part of path) {
    if (currentNode.type !== 'dir' || !currentNode.children || !currentNode.children[part]) {
      return null;
    }
    currentNode = currentNode.children[part];
  }
  return currentNode;
}
