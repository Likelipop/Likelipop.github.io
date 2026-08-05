export interface Project {
  id: string;
  title: string;
  subtitle: string;
  category: 'data-engineering' | 'ai-ml' | 'ai-agent';
  actName: string;
  actNumber: number;
  period?: string;
  techStack: string[];
  description: string[];
  liveDemo?: string;
  githubUrl?: string;
  featured?: boolean;
}

export interface Education {
  institution: string;
  degree: string;
  period: string;
  gpa?: string;
  coursework: string[];
}

export interface Experience {
  role: string;
  company: string;
  period: string;
  highlights: string[];
}

export interface ProfileData {
  name: string;
  title: string;
  tagline: string;
  bio: string;
  location: string;
  phone: string;
  email: string;
  github: string;
  linkedin: string;
  education: Education[];
  skills: {
    programming: string[];
    mlFrameworks: string[];
    dataEngineering: string[];
    databases: string[];
    devops: string[];
    languages: string[];
  };
  experience: Experience[];
  projects: Project[];
  asciiConfig: {
    heroVideoPath: string;
    asciiRampFine: string;
    asciiRampCoarse: string;
    defaultDensity: 'fine' | 'medium' | 'coarse';
  };
}

export const PROFILE_DATA: ProfileData = {
  name: "Tran Tien Dat",
  title: "AI Engineer & Data Scientist",
  tagline: "Bridging Scalable Data Pipelines with Cutting-Edge AI & LangGraph Agents",
  bio: "Hi there! I'm Dat, a Data Science & Computational Mathematics student at VNU-HCMUS (GPA 3.5/4.0). My passion lies in understanding data from its core mathematical roots, engineering reliable data pipelines, and building intelligent AI agents to solve real-world problems.",
  location: "Ho Chi Minh City, Vietnam",
  phone: "(+84) 343 959 856",
  email: "verylikelipop@gmail.com",
  github: "https://github.com/Likelipop",
  linkedin: "https://linkedin.com/in/dat-tran-5aa0613ab",
  
  education: [
    {
      institution: "University of Science, VNU-HCM",
      degree: "Bachelor of Data Science and Computational Mathematics",
      period: "2022 – Present",
      gpa: "3.5 / 4.0",
      coursework: [
        "Natural Language Processing",
        "Statistical Analysis",
        "Machine Learning",
        "Database Management Systems",
        "Data Structures & Algorithms"
      ]
    },
    {
      institution: "Ben Tre High School for the Gifted",
      degree: "Specialized Program in Informatics",
      period: "2019 – 2022",
      coursework: ["Competitive Programming", "Advanced Algorithms", "Data Structures"]
    }
  ],

  skills: {
    programming: ["Python", "C++", "SQL (PostgreSQL)", "Bash", "Java", "R"],
    mlFrameworks: ["PyTorch", "LangGraph", "Scikit-learn", "XGBoost", "LightGBM", "HuggingFace", "LoRA"],
    dataEngineering: ["Databricks", "Dagster", "PySpark", "MinIO Object Storage", "Metabase Analytics"],
    databases: ["PostgreSQL", "ChromaDB (Vector DB)", "MongoDB", "BM25"],
    devops: ["Docker", "Git", "Linux", "Django", "Gunicorn", "Nginx"],
    languages: ["English (IELTS Academic 6.5)", "Vietnamese (Native)"]
  },

  experience: [
    {
      role: "Data Operations Collaborator",
      company: "Asia Labs",
      period: "2023",
      highlights: [
        "Worked alongside research engineers to clean, manage, and annotate high-precision image datasets for clinical object detection models.",
        "Discovered firsthand how strict data quality control directly impacts the stability and accuracy of AI inference."
      ]
    }
  ],

  projects: [
    {
      id: "readques",
      title: "ReadQues — AI-Powered News Platform",
      subtitle: "Full-Stack System with LangGraph Multi-Agent Orchestration",
      category: "ai-agent",
      actName: "Act III: Deploying Intelligent Production Systems",
      actNumber: 3,
      featured: true,
      techStack: ["LangGraph", "Django", "ChromaDB", "BM25", "Docker", "DigitalOcean"],
      liveDemo: "https://www.readques.app",
      description: [
        "I built a full-stack platform that curates daily English news to help users improve reading comprehension while staying updated with global events.",
        "Combined hybrid search (ChromaDB semantic vector search + BM25 lexical search) with automated daily ingestion, article simplification, and dynamic quiz generation using LangGraph multi-agent workflows.",
        "Containerized and deployed the complete stack (Docker, Gunicorn, Nginx) on a DigitalOcean Droplet, making it a live, publicly accessible product."
      ]
    },
    {
      id: "fake-news-transformer",
      title: "Fake News Detection with Transformer Variants",
      subtitle: "NLP Classification with PyTorch, HuggingFace & LoRA Adapters",
      category: "ai-ml",
      actName: "Act II: Deep Learning & Transformer Research",
      actNumber: 2,
      featured: true,
      techStack: ["PyTorch", "HuggingFace", "BERT", "XLM-RoBERTa", "LoRA", "LightningDataModule"],
      description: [
        "Tackled misinformation online by building a deep learning text classifier across a dataset of ~79,000 English news articles.",
        "Fine-tuned BERT and XLM-RoBERTa models, constructed custom PyTorch Dataset pipelines, and benchmarked parameter-efficient LoRA adapters against full model fine-tuning.",
        "Achieved a 93% F1-score with XLM-RoBERTa while demonstrating that LoRA adapters cut training time by 2-3x with negligible loss in accuracy."
      ]
    },
    {
      id: "book-rec-system",
      title: "Book Recommendation System & Data Pipeline",
      subtitle: "Data Orchestration with Databricks & Dagster",
      category: "data-engineering",
      actName: "Act I: Building the Data Engineering Foundation",
      actNumber: 1,
      featured: true,
      techStack: ["Databricks Serverless", "Dagster", "PySpark", "Metabase", "PostgreSQL"],
      description: [
        "Learned that strong AI starts with solid data infrastructure: I engineered scalable data pipelines and automated asset sensors using Databricks Serverless and Dagster.",
        "Created interactive Metabase dashboards analyzing user-book rating distributions to uncover reading patterns and drive business insights."
      ]
    },
    {
      id: "brazil-ecommerce",
      title: "Brazilian E-Commerce Analytics Pipeline",
      subtitle: "Relational Data Modeling & Business Analytics",
      category: "data-engineering",
      actName: "Act I: Building the Data Engineering Foundation",
      actNumber: 1,
      techStack: ["PostgreSQL", "SQL", "Python", "Metabase", "ETL"],
      description: [
        "Designed and implemented a relational ETL data pipeline from the Olist Brazilian E-Commerce dataset, connecting customer orders, products, and payment flows.",
        "Built interactive Metabase BI dashboards to track operational metrics and customer purchasing behavior."
      ]
    },
    {
      id: "image-permutation",
      title: "Image Permutation Prediction (ViT)",
      subtitle: "Re-imagining DeepPermNet with Vision Transformers",
      category: "ai-ml",
      actName: "Act II: Deep Learning & Transformer Research",
      actNumber: 2,
      techStack: ["PyTorch", "Vision Transformer (ViT)", "DeepPermNet", "Computer Vision"],
      description: [
        "Explored modern Computer Vision by re-implementing DeepPermNet, replacing standard CNN layers with a Vision Transformer (ViT) backbone to improve feature representation."
      ]
    }
  ],

  asciiConfig: {
    heroVideoPath: "/assets/video/12354535.mp4",
    asciiRampFine: "$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrft/\\|()1{}[]?-_+~<>i!lI;:,\"^`'. ",
    asciiRampCoarse: "@%#*+=-:. ",
    defaultDensity: "fine"
  }
};
