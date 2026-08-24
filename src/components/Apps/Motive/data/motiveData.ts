import { Project, SkillGroup } from '../types';

export const PROJECTS: Project[] = [
  {
    title: 'ReadQues — AI Agent-Powered News Platform',
    tagline: 'Empowering reading comprehension through autonomous LangGraph agent workflows',
    category: 'LLM Agents & Hybrid Search',
    status: 'LIVE PRODUCT',
    description: 'An AI-powered news platform that empowers users to advance their reading comprehension while keeping up with daily news. Incorporates automated ETL pipelines, hybrid search (BM25 + vector search), and multi-agent assistance features.',
    stack: ['LangGraph', 'Django', 'ChromaDB', 'MongoDB', 'BM25', 'Docker', 'Gunicorn', 'Nginx', 'DigitalOcean'],
    liveUrl: 'https://www.readques.app',
    githubUrl: 'https://github.com/Likelipop',
    bulletPoints: [
      'Built automated ETL pipeline to ingest news from APIs, clean and transform unstructured text, and store in MongoDB and ChromaDB.',
      'Implemented hybrid retrieval combining BM25 keyword matching with vector semantic search for accurate content recommendations.',
      'Developed AI agent workflows using LangGraph with prompt design and tool integration for document summarization, phrase simplification, and dynamic quiz generation.',
      'Deployed to production using Docker, Gunicorn, and Nginx on a DigitalOcean Droplet with automated daily content updates.'
    ]
  },
  {
    title: 'Fake News Detection with Transformer Variants',
    tagline: 'Text classification & Parameter-Efficient Fine-Tuning (LoRA) benchmarking',
    category: 'NLP & Deep Learning',
    status: 'RESEARCH PROJECT',
    description: 'A text classification system to automatically detect fake news and misinformation across a combined corpus of ~79,000 English news articles, benchmarking full fine-tuning against parameter-efficient LoRA adapters.',
    stack: ['Python', 'PyTorch', 'HuggingFace', 'LoRA', 'BERT', 'XLM-RoBERTa'],
    githubUrl: 'https://github.com/Likelipop',
    bulletPoints: [
      'Built dataset cleaning, tokenization, training, evaluation, and testing pipelines in PyTorch across ~79k news articles.',
      'Fine-tuned BERT and XLM-RoBERTa with custom classification heads for misinformation detection.',
      'Benchmarked full fine-tuning against parameter-efficient LoRA adapters on attention layers to compare training cost vs. accuracy.',
      'Achieved 93% F1-score with XLM-RoBERTa (best overall) and 92% with BERT; LoRA cut training time by ~2-3x with only ~1% score difference.'
    ]
  },
  {
    title: 'Fruit Ranking based on Visual Permutation',
    tagline: 'Vision Transformer (ViT) representation learning & post-training quantization',
    category: 'Computer Vision & MLOps',
    status: 'ML EXPERIMENT',
    description: 'Re-implemented DeepPermNet by replacing conventional CNN layers with a Vision Transformer (ViT) backbone to improve representation learning and applied post-training quantization for edge deployment.',
    stack: ['Python', 'PyTorch', 'Vision Transformer (ViT)', 'OpenCV', 'Quantization (MLOps)'],
    githubUrl: 'https://github.com/Likelipop',
    bulletPoints: [
      'Re-implemented DeepPermNet architecture with a Vision Transformer (ViT) backbone to enhance visual feature representation.',
      'Improved model convergence and ranking performance on visual permutation tasks.',
      'Applied post-training quantization to the trained model, significantly reducing model size and improving inference latency.'
    ]
  },
  {
    title: 'Book Recommendation System & Pipeline',
    tagline: 'End-to-end data pipeline feeding a real-time ML recommendation engine',
    category: 'Data Engineering for ML',
    status: 'COMPLETED PIPELINE',
    description: 'Engineered scalable ETL data pipelines and automated asset sensors using Databricks and Dagster, deploying the recommendation engine as a Dockerized Streamlit app for real-time inference.',
    stack: ['Databricks', 'Dagster', 'Python', 'Streamlit', 'Docker', 'ETL/ELT'],
    githubUrl: 'https://github.com/Likelipop',
    bulletPoints: [
      'Engineered scalable ETL pipelines and automated asset sensors using Databricks and Dagster to ensure reliable data workflows.',
      'Constructed clean feature feeds and metadata pipelines required by the recommendation engine.',
      'Deployed the recommendation engine as a Dockerized Streamlit application, enabling real-time inference and streamlined delivery.'
    ]
  },
  {
    title: 'Brazilian E-Commerce Analytics Pipeline',
    tagline: 'Relational data modeling and analytical query pipelines over Olist dataset',
    category: 'Database Systems & Data Foundations',
    status: 'DATA PIPELINE',
    description: 'Constructed a relational data pipeline and SQL workflows from the Olist Brazilian E-Commerce dataset spanning customers, orders, products, and payments to support downstream analytics.',
    stack: ['PostgreSQL', 'SQL', 'Python', 'Data Modeling', 'Analytics'],
    githubUrl: 'https://github.com/Likelipop',
    bulletPoints: [
      'Constructed a relational data pipeline from the Olist Brazilian E-Commerce dataset spanning customers, orders, products, and payments.',
      'Developed optimized SQL workflows for data integration, aggregation querying, and e-commerce analytics.'
    ]
  }
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    title: 'Programming Languages',
    items: [
      { name: 'Python', tier: 'proficient' },
      { name: 'C++', tier: 'proficient' },
      { name: 'SQL (PostgreSQL)', tier: 'proficient' },
      { name: 'Bash', tier: 'competent' },
      { name: 'PHP', tier: 'competent' },
      { name: 'Java', tier: 'competent' },
      { name: 'R', tier: 'competent' }
    ]
  },
  {
    title: 'AI, LLM & Machine Learning',
    items: [
      { name: 'Prompt Engineering', tier: 'proficient' },
      { name: 'LangChain', tier: 'competent' },
      { name: 'PyTorch', tier: 'competent' },
      { name: 'LangGraph', tier: 'foundational' },
      { name: 'HuggingFace', tier: 'foundational' },
      { name: 'scikit-learn', tier: 'foundational' },
      { name: 'LoRA (PEFT)', tier: 'foundational' },
      { name: 'Azure AI Foundry', tier: 'foundational' },
      { name: 'TensorFlow', tier: 'foundational' }
    ]
  },
  {
    title: 'Data Infrastructure (Supporting AI/ML)',
    items: [
      { name: 'PostgreSQL', tier: 'proficient' },
      { name: 'MongoDB', tier: 'proficient' },
      { name: 'Pandas', tier: 'proficient' },
      { name: 'Dagster', tier: 'proficient' },
      { name: 'Databricks', tier: 'competent' },
      { name: 'PySpark', tier: 'foundational' },
      { name: 'ETL/ELT', tier: 'foundational' },
      { name: 'ChromaDB', tier: 'foundational' },
      { name: 'Minio', tier: 'foundational' },
      { name: 'Metabase', tier: 'foundational' }
    ]
  },
  {
    title: 'Backend, MLOps & Tools',
    items: [
      { name: 'Docker', tier: 'proficient' },
      { name: 'Git/GitHub', tier: 'competent' },
      { name: 'Streamlit', tier: 'competent' },
      { name: 'Django', tier: 'competent' },
      { name: 'Linux/Ubuntu', tier: 'competent' },
      { name: 'FastAPI', tier: 'foundational' },
      { name: 'Post-Training Quantization', tier: 'foundational' }
    ]
  },
  {
    title: 'Languages & Certification',
    items: [
      { name: 'English (IELTS Academic: 6.5)', tier: 'certification' },
      { name: 'Vietnamese (Native)', tier: 'certification' }
    ]
  }
];
