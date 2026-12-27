export interface ProjectLink {
  label: string;
  url: string;
  kind: "code" | "live";
}

export interface Stage {
  name: string;
  detail: string;
}

export interface Project {
  id: string;
  /** Full title, used in the case study. */
  title: string;
  /** Short name, used where space is tight. */
  name: string;
  summary: string;
  description: string;
  tech: string[];
  featured: boolean;
  /** Served as /projects/{file}.webp (1600px wide) and {file}-800.webp. */
  image?: { file: string; height: number; alt: string };
  links: ProjectLink[];
  stats?: { value: string; label: string }[];
  stages?: Stage[];
  dots?: { total: number; lit: number; caption: string };
  /** Entry on the experience timeline. */
  record?: { organization: string; period: string; description: string; highlights: string[] };
}

export const projects: Project[] = [
  {
    id: "sarvavaani",
    title: "SarvaVaani – Real-Time Hindi-to-English Speech Translation",
    name: "SarvaVaani",
    summary: "A streaming speech-to-speech model that hears Hindi and speaks English while the Hindi is still arriving.",
    description: "Silver medal, 2nd of 23 IITs, at Inter IIT Tech Meet 15.0 (High Prep, Sarvam AI): a streaming speech-to-speech model that hears Hindi, including Hindi-English code-mixing, and speaks English while the Hindi is still arriving. Built BharatBoli, a 200-hour Hindi speech dataset (16K clips, 180K sentences, 17 licensed sources) with a pipeline of quality checks, speaker diarization, language ID, multi-model ASR voting (WER 6.91), word-level alignment and LLM translation. Generated 16K training pairs of TTS English speech timed word by word after the aligned Hindi. Fully fine-tuned the 3.1B-parameter Hibiki-Zero model on H100 GPUs with supervised fine-tuning, then GRPO reinforcement learning with BLEU and latency rewards. Raised intent accuracy from 54.4% to 66.5% and entity accuracy from 67.3% to 71.9%, and cut latency by 31% (4.42 s to 3.05 s), confirmed with paired bootstrap 95% confidence intervals. Deployed as an offline WebSocket streaming server in a container that passed the organizers' submission check.",
    tech: [
      "PyTorch",
      "Hugging Face",
      "Hibiki-Zero",
      "GRPO",
      "Slurm",
      "Docker"
    ],
    featured: true,
    image: {
      file: "sarvavaani",
      height: 829,
      alt: "Diagram of the BharatBoli pipeline: raw audio becomes Hindi transcripts, word timestamps and English translations in one dataset record"
    },
    links: [],
    stats: [
      {
        value: "3.05 s",
        label: "latency, down from 4.42 s"
      },
      {
        value: "66.5%",
        label: "intent accuracy, up from 54.4%"
      },
      {
        value: "71.9%",
        label: "entity accuracy, up from 67.3%"
      }
    ],
    stages: [
      {
        name: "Collect",
        detail: "200 hours of Hindi speech: 16K clips and 180K sentences from 17 licensed sources."
      },
      {
        name: "Clean",
        detail: "Quality checks, speaker diarization and language ID."
      },
      {
        name: "Transcribe",
        detail: "Multi-model ASR voting, at a word error rate of 6.91."
      },
      {
        name: "Align",
        detail: "Word-level alignment, then LLM translation."
      },
      {
        name: "Pair",
        detail: "16K training pairs of TTS English speech, timed word by word after the aligned Hindi."
      },
      {
        name: "Fine-tune",
        detail: "Full fine-tuning of the 3.1B-parameter Hibiki-Zero model on H100 GPUs: supervised first, then GRPO with BLEU and latency rewards."
      },
      {
        name: "Serve",
        detail: "An offline WebSocket streaming server in a container that passed the organizers' submission check."
      }
    ]
  },
  {
    id: "vlm",
    title: "Remote-Sensing Image Captioning with VLMs",
    name: "Remote-Sensing Captioning",
    summary: "Qwen2.5-VL-3B taught to caption satellite and aerial images by training 0.3% of its parameters.",
    description: "Fine-tuned the Qwen2.5-VL-3B vision-language model with LoRA (11.3M trainable parameters, 0.3% of the model) to caption 20,264 satellite and aerial images from VRSBench, using 12.7 GB per GPU instead of the 60 GB needed for full fine-tuning. Ran 6 controlled ablations on adapter placement, resolution, learning-rate schedule and gradient accumulation. Scaled training to 2 GPUs with PyTorch DDP and FP16 mixed precision for near-linear 2x throughput (full dataset in 136 minutes). Improved BLEU-4 by 14% and BERT-BLEU-4 from 0.669 to 0.686 on 1,000 held-out images, confirmed with paired bootstrap 95% confidence intervals; MBR decoding beat greedy and beam search.",
    tech: [
      "PyTorch",
      "Hugging Face",
      "Qwen2.5-VL",
      "LoRA",
      "DDP",
      "FP16"
    ],
    featured: true,
    image: {
      file: "vlm_captioning",
      height: 874,
      alt: "README for the VRSBench captioning project with its results table"
    },
    links: [
      {
        label: "GitHub",
        url: "https://github.com/Rishu22889/TASK-01-IMAGE-CAPTIONING",
        kind: "code"
      }
    ],
    stats: [
      {
        value: "12.7 GB",
        label: "per GPU, instead of 60 GB for full fine-tuning"
      },
      {
        value: "+14%",
        label: "BLEU-4 on 1,000 held-out images"
      },
      {
        value: "136 min",
        label: "for the full dataset on 2 GPUs"
      }
    ],
    stages: [
      {
        name: "Data",
        detail: "20,264 satellite and aerial images from VRSBench."
      },
      {
        name: "Adapt",
        detail: "LoRA on Qwen2.5-VL-3B: 11.3M trainable parameters, 0.3% of the model."
      },
      {
        name: "Ablate",
        detail: "6 controlled ablations on adapter placement, resolution, learning-rate schedule and gradient accumulation."
      },
      {
        name: "Scale",
        detail: "PyTorch DDP and FP16 mixed precision on 2 GPUs, for near-linear 2x throughput."
      },
      {
        name: "Decode",
        detail: "MBR decoding beat greedy and beam search."
      },
      {
        name: "Evaluate",
        detail: "1,000 held-out images. BERT-BLEU-4 rose from 0.669 to 0.686, confirmed with paired bootstrap 95% confidence intervals."
      }
    ],
    dots: {
      total: 333,
      lit: 1,
      caption: "Each square is 0.3% of the model. The lit one is everything that was trained."
    },
    record: {
      organization: "Vision-Language Model Fine-Tuning",
      period: "2026",
      description: "Fine-tuned Qwen2.5-VL-3B with LoRA to caption 20,264 satellite and aerial images, at 12.7 GB per GPU instead of 60 GB for full fine-tuning.",
      highlights: [
        "Ran 6 controlled ablations; LoRA on all 32 vision-encoder blocks gave the best model",
        "Scaled to 2 GPUs with DDP and FP16 mixed precision for near-linear 2x throughput",
        "BLEU-4 +14% on 1,000 held-out images, confirmed with paired bootstrap 95% CIs"
      ]
    }
  },
  {
    id: "object",
    title: "Text-Driven Object Removal & Replacement on CPU",
    name: "Text-Driven Object Editing",
    summary: "Type a plain-English instruction and an object leaves the photo, or becomes something else. No GPU involved.",
    description: "CPU-only image-editing pipeline that removes or replaces objects from a plain-English instruction, chaining LLM parsing (Qwen2.5-0.5B, 4-bit), detection (YOLOv8n-seg, YOLO-World), segmentation (MobileSAM), inpainting (MI-GAN) and generation (Stable Diffusion 1.5). Object removal runs in 1.8 seconds with 33.5 MB of weights after benchmarking classical, GAN and diffusion inpainting. Object replacement is 5x faster (449 s to 88 s) with LCM-LoRA and TAESD. A YOLO-World fallback raised grounding accuracy from 3/10 to 8/10, and a deterministic alias layer raised object-class accuracy from 19/26 to 26/26. Packaged as a CLI and Python API with pytest tests.",
    tech: [
      "PyTorch",
      "YOLOv8",
      "MobileSAM",
      "Stable Diffusion",
      "ONNX Runtime",
      "OpenCV"
    ],
    featured: true,
    image: {
      file: "object_editing",
      height: 869,
      alt: "Three photos of a highway: the original with a dark sedan, the sedan removed, and the sedan replaced by a red bicycle"
    },
    links: [
      {
        label: "GitHub",
        url: "https://github.com/Rishu22889/TASK-02-OBJECT-EDITING",
        kind: "code"
      }
    ],
    stats: [
      {
        value: "1.8 s",
        label: "to remove an object, with 33.5 MB of weights"
      },
      {
        value: "88 s",
        label: "to replace one, down from 449 s"
      },
      {
        value: "26/26",
        label: "object classes right, up from 19/26"
      }
    ],
    stages: [
      {
        name: "Parse",
        detail: "Qwen2.5-0.5B in 4-bit reads the instruction. A deterministic alias layer raised object-class accuracy from 19/26 to 26/26."
      },
      {
        name: "Detect",
        detail: "YOLOv8n-seg, with a YOLO-World fallback that raised grounding accuracy from 3/10 to 8/10."
      },
      {
        name: "Segment",
        detail: "MobileSAM cuts the object mask."
      },
      {
        name: "Inpaint",
        detail: "MI-GAN fills the hole. Removal takes 1.8 seconds."
      },
      {
        name: "Generate",
        detail: "Stable Diffusion 1.5 draws the replacement. LCM-LoRA and TAESD cut it from 449 s to 88 s."
      }
    ]
  },
  {
    id: "grid07",
    title: "Grid07 – Enterprise Knowledge Graph Agent",
    name: "Grid07",
    summary: "Answers questions over knowledge graphs and enterprise documents.",
    description: "Enterprise search and AI agent platform that retrieves, analyzes, and answers questions over structured knowledge graphs and enterprise documents. Built using Python, FastAPI, and Neo4j with hybrid semantic search, intelligent retrieval, and an interactive web interface for efficient knowledge discovery.",
    tech: [
      "Python",
      "FastAPI",
      "Knowledge Graph",
      "LLM",
      "RAG",
      "Docker"
    ],
    featured: true,
    image: {
      file: "grid07",
      height: 918,
      alt: "Grid07 chat interface in neon colours with persona selection on the left and a conversation on the right"
    },
    links: [
      {
        label: "GitHub",
        url: "https://github.com/Rishu22889/grid07_ai",
        kind: "code"
      },
      {
        label: "Web Link",
        url: "https://grid07ai.vercel.app",
        kind: "live"
      }
    ],
    stages: [
      {
        name: "Connect",
        detail: "Structured knowledge graphs and enterprise documents, with Neo4j for contextual search."
      },
      {
        name: "Retrieve",
        detail: "Hybrid semantic search picks the relevant context."
      },
      {
        name: "Answer",
        detail: "LLM-powered semantic querying and response generation."
      },
      {
        name: "Serve",
        detail: "A FastAPI backend and interactive web interface, containerized with Docker."
      }
    ],
    record: {
      organization: "Enterprise AI + Knowledge Graph Project",
      period: "2026",
      description: "Built an enterprise AI platform that enables semantic search and question answering over structured knowledge graphs and enterprise documents using Retrieval-Augmented Generation (RAG).",
      highlights: [
        "Developed a hybrid RAG pipeline for intelligent enterprise document retrieval",
        "Built FastAPI backend integrated with Neo4j Knowledge Graph for contextual search",
        "Implemented LLM-powered semantic querying and response generation",
        "Containerized the complete application using Docker for scalable deployment"
      ]
    }
  },
  {
    id: "receipt",
    title: "Receipt Reader & Expense Auto-Approval",
    name: "Receipt Reader",
    summary: "Reads receipt photos, then lets auditable rules decide approve or review. The model never approves money on its own.",
    description: "Reads expense-claim receipt photos with a combined PaddleOCR-VL + Tesseract reader, then auditable rules decide approve or review with reason codes; the model never approves money on its own. Found 25 past claims (₹14,283) that policy says should have been stopped, and duplicate-bill matching on vendor + bill number found 28 re-claimed bills where image hashing found 4. Detects pen-altered totals from the bill's own arithmetic and treats prompt-injection stamps as data. On a chronological holdout: amount 95%, bill number 95%, vendor 98%, with uncertain fields left blank and sent to a person. Cut VLM inference from ~180 s to ~3 s per receipt by fixing a disabled KV cache. FastAPI service with 120 automated tests.",
    tech: [
      "Python",
      "PaddleOCR-VL",
      "Tesseract",
      "FastAPI",
      "pytest"
    ],
    featured: true,
    image: {
      file: "receipt_reader",
      height: 916,
      alt: "Receipt check screen showing an approved claim with vendor, bill number, total and the list of passed checks"
    },
    links: [
      {
        label: "GitHub",
        url: "https://github.com/Rishu22889/receipts-reader",
        kind: "code"
      }
    ],
    stats: [
      {
        value: "₹14,283",
        label: "across 25 past claims that policy says should have been stopped"
      },
      {
        value: "~3 s",
        label: "VLM inference per receipt, down from ~180 s"
      },
      {
        value: "120",
        label: "automated tests"
      }
    ],
    stages: [
      {
        name: "Read",
        detail: "PaddleOCR-VL and Tesseract read the photo together. Fixing a disabled KV cache cut VLM inference from ~180 s to ~3 s."
      },
      {
        name: "Verify",
        detail: "The bill's own arithmetic exposes pen-altered totals. Prompt-injection stamps are treated as data."
      },
      {
        name: "Match",
        detail: "Vendor + bill number found 28 re-claimed bills, where image hashing found 4."
      },
      {
        name: "Decide",
        detail: "Auditable rules choose approve or review, with reason codes."
      },
      {
        name: "Hand over",
        detail: "Uncertain fields are left blank and sent to a person."
      }
    ],
    dots: {
      total: 28,
      lit: 4,
      caption: "28 re-claimed bills, found by vendor + bill number. Image hashing found 4."
    }
  },
  {
    id: "warranty",
    title: "Warranty-Fraud Review Queue",
    name: "Warranty-Fraud Queue",
    summary: "Ranks warranty claims for a desk that can only investigate 40 a month, and leaves every decision to a person.",
    description: "Ranks warranty claims for a 40-a-month investigation desk, with a human in the loop and no automatic rejection. Validated walk-forward with a 30-day label lag: caught 37 of 59 known frauds with 40 reviews a month in historical replay. Linked a jump in small-claim fraud (0.54% to 3.23%) to an auto-approval policy change, and recommended 36 ranked + 4 random reviews so the desk also finds patterns the model misses. Optimised for precision@40 and rupee impact rather than accuracy, since a model that flags nothing scores 98.7%. Served through FastAPI.",
    tech: [
      "Python",
      "scikit-learn",
      "Pandas",
      "FastAPI"
    ],
    featured: true,
    image: {
      file: "warranty_fraud",
      height: 904,
      alt: "Warranty claim review screen with a claim form and a high-priority risk score of 0.970 with its reasons"
    },
    links: [
      {
        label: "GitHub",
        url: "https://github.com/Rishu22889/Kestrel-Home-Model",
        kind: "code"
      }
    ],
    stats: [
      {
        value: "37 of 59",
        label: "known frauds caught at 40 reviews a month, in historical replay"
      },
      {
        value: "36 + 4",
        label: "ranked plus random reviews, so the desk also finds what the model misses"
      },
      {
        value: "98.7%",
        label: "what a model that flags nothing scores on accuracy"
      }
    ],
    stages: [
      {
        name: "Score",
        detail: "Each claim gets a relative risk score, optimised for precision@40 and rupee impact rather than accuracy."
      },
      {
        name: "Validate",
        detail: "Walk-forward validation with a 30-day label lag."
      },
      {
        name: "Queue",
        detail: "36 ranked and 4 random reviews fill the 40-a-month desk."
      },
      {
        name: "Investigate",
        detail: "A person decides. Nothing is rejected automatically."
      },
      {
        name: "Serve",
        detail: "Served through FastAPI."
      }
    ],
    dots: {
      total: 59,
      lit: 37,
      caption: "59 known frauds. The 37 lit ones were caught at 40 reviews a month."
    }
  },
  {
    id: "amazon",
    title: "Amazon Product Price Prediction",
    name: "Amazon Price Prediction",
    summary: "Prices a product from its text, its category and its photo.",
    description: "End-to-end multimodal machine learning system that predicts Amazon product prices using textual, categorical, and image features from 75,000+ products. Built with Python and PyTorch, leveraging TF-IDF, EfficientNet image embeddings, and gradient boosting models with a weighted ensemble for accurate price estimation through an interactive web application.",
    tech: [
      "Python",
      "PyTorch",
      "LightGBM",
      "CatBoost",
      "TF-IDF",
      "OpenCV"
    ],
    featured: true,
    image: {
      file: "amazon",
      height: 913,
      alt: "Price Check app: a product listing form beside a receipt-style price estimate of $11.23"
    },
    links: [
      {
        label: "GitHub",
        url: "https://github.com/Rishu22889/amazon_ml_challenge_25",
        kind: "code"
      },
      {
        label: "Live Demo",
        url: "https://amazon-ml-challenge-25.vercel.app",
        kind: "live"
      },
      {
        label: "Backend",
        url: "https://amazon-price-predictor-api-309171150964.asia-south1.run.app",
        kind: "live"
      }
    ],
    stages: [
      {
        name: "Inputs",
        detail: "Textual, categorical and image features from 75,000+ products."
      },
      {
        name: "Embed",
        detail: "TF-IDF for product text, one-hot encoding for categories, EfficientNet embeddings for images."
      },
      {
        name: "Model",
        detail: "LightGBM, CatBoost and XGBoost regressors, trained and benchmarked."
      },
      {
        name: "Ensemble",
        detail: "A weighted ensemble produces the estimate."
      },
      {
        name: "Serve",
        detail: "An interactive web app with image upload and automated preprocessing."
      }
    ],
    record: {
      organization: "Multimodal Machine Learning Project",
      period: "2026",
      description: "Built an end-to-end multimodal machine learning pipeline to predict Amazon product prices by combining textual, categorical, and image features from 75,000+ products.",
      highlights: [
        "Engineered multimodal features using TF-IDF for product text, one-hot encoding for categorical attributes, and EfficientNet image embeddings extracted with PyTorch",
        "Trained and benchmarked LightGBM, CatBoost, and XGBoost regression models, then implemented a weighted ensemble to improve prediction accuracy",
        "Optimized the LightGBM-based pipeline, achieving 11.42 MAE, 33.04 RMSE, 0.277 R², and 50.14% SMAPE on the validation set",
        "Developed an interactive web application for real-time product price prediction with image upload and automated feature preprocessing"
      ]
    }
  },
  {
    id: "brain",
    title: "MRI Brain Tumor Detection System",
    name: "Brain Tumor Detection",
    summary: "Sorts MRI scans into four classes and says how confident it is.",
    description: "Deep learning-based MRI brain tumor classification system using ResNet-18 (transfer learning) built with PyTorch. Classifies 4 classes — Glioma, Meningioma, Pituitary Tumor, and No Tumor — and provides confidence percentage for predictions. Deployed as an interactive Streamlit web application.",
    tech: [
      "Python",
      "PyTorch",
      "CNN",
      "ResNet-18",
      "Streamlit"
    ],
    featured: true,
    image: {
      file: "brain_tumor",
      height: 863,
      alt: "Brain tumor detection app with an uploaded MRI scan classified as glioma"
    },
    links: [
      {
        label: "GitHub",
        url: "https://github.com/Rishu22889/brain_tumor_classifier/",
        kind: "code"
      },
      {
        label: "Web Link",
        url: "https://brain-tumor-classifier-736634190695.asia-south1.run.app",
        kind: "live"
      }
    ],
    stages: [
      {
        name: "Upload",
        detail: "An MRI scan enters through the web application."
      },
      {
        name: "Classify",
        detail: "ResNet-18 with transfer learning, built with PyTorch."
      },
      {
        name: "Report",
        detail: "Glioma, Meningioma, Pituitary Tumor or No Tumor, with a confidence percentage."
      }
    ]
  },
  {
    id: "mospi",
    title: "MoSPI Scraper + LLaMA-Powered RAG Chatbot",
    name: "MoSPI RAG Chatbot",
    summary: "A chatbot that answers from MoSPI publications it scraped itself.",
    description: "Built an end-to-end data pipeline and RAG-based chatbot system for MoSPI publications. Implemented an incremental web scraper with SHA-256 fingerprinting to avoid duplicate ingestion, followed by ETL processing of HTML and PDFs using BeautifulSoup and pdfplumber. Developed a LLaMA 3-powered chatbot with FAISS vector search and FastAPI backend, containerized with Docker for scalable deployment.",
    tech: [
      "Python",
      "FastAPI",
      "LLaMA 3",
      "FAISS",
      "RAG",
      "BeautifulSoup",
      "pdfplumber",
      "SQLite",
      "Docker"
    ],
    featured: true,
    image: {
      file: "mospi_rag",
      height: 882,
      alt: "MoSPI statistical Q&A chatbot answering a question on GDP growth with cited sources"
    },
    links: [
      {
        label: "GitHub",
        url: "https://github.com/Rishu22889/mospi",
        kind: "code"
      }
    ],
    stages: [
      {
        name: "Scrape",
        detail: "An incremental scraper with SHA-256 fingerprinting avoids duplicate ingestion."
      },
      {
        name: "Extract",
        detail: "ETL over HTML and PDFs with BeautifulSoup and pdfplumber."
      },
      {
        name: "Index",
        detail: "FAISS vector search."
      },
      {
        name: "Answer",
        detail: "A LLaMA 3-powered chatbot responds from the retrieved text."
      },
      {
        name: "Serve",
        detail: "FastAPI backend, containerized with Docker."
      }
    ],
    record: {
      organization: "LLM + Data Engineering Project",
      period: "2026",
      description: "Built a production-ready RAG system for querying MoSPI publications by combining incremental web scraping, ETL pipelines, and LLaMA 3-powered semantic search.",
      highlights: [
        "Implemented incremental web scraper using SHA-256 fingerprinting to prevent duplicate ingestion",
        "Built ETL pipeline with BeautifulSoup and pdfplumber for HTML and PDF processing",
        "Developed LLaMA 3 + FAISS powered chatbot with FastAPI backend",
        "Containerized the entire application using Docker for scalable deployment"
      ]
    }
  },
  {
    id: "driver",
    title: "AI Driver Monitoring System",
    name: "Driver Monitoring",
    summary: "Watches a driver for fatigue, distraction and emotion, in real time.",
    description: "Real-time AI-powered driver monitoring system that analyzes fatigue, distraction, and emotion using computer vision. Built with OpenCV and CNN models in PyTorch, integrated with FastAPI backend and Streamlit dashboard. Calculates dynamic risk levels using mathematical scoring logic and visualizes real-time analytics with PostgreSQL-backed data updates and live charts.",
    tech: [
      "Python",
      "OpenCV",
      "PyTorch",
      "CNN",
      "FastAPI",
      "Streamlit",
      "MobileNetV2"
    ],
    featured: false,
    image: {
      file: "driver_monitoring",
      height: 860,
      alt: "Driver monitoring dashboard showing a high-risk status with fatigue, distraction and emotion scores"
    },
    links: [
      {
        label: "GitHub",
        url: "https://github.com/Rishu22889/driver_monitoring_system/",
        kind: "code"
      }
    ],
    stages: [
      {
        name: "Capture",
        detail: "OpenCV reads the camera feed."
      },
      {
        name: "Detect",
        detail: "CNN models in PyTorch, with MobileNetV2, pick up fatigue, distraction and emotion."
      },
      {
        name: "Score",
        detail: "Mathematical scoring logic combines the outputs into a dynamic risk level."
      },
      {
        name: "Monitor",
        detail: "A FastAPI backend and Streamlit dashboard with PostgreSQL-backed live charts."
      }
    ],
    record: {
      organization: "Computer Vision + Real-Time AI Project",
      period: "2026",
      description: "Developed a real-time AI-powered driver monitoring system for fatigue, distraction, and emotion detection using computer vision and deep learning.",
      highlights: [
        "Built a low-latency inference pipeline using PyTorch, OpenCV, and MobileNetV2",
        "Implemented real-time fatigue, distraction, and emotion detection",
        "Designed a dynamic risk-scoring engine combining multiple AI model outputs",
        "Integrated FastAPI backend with Streamlit dashboard for live monitoring and analytics"
      ]
    }
  },
  {
    id: "agenthire",
    title: "AgentHire",
    name: "AgentHire",
    summary: "Reads job descriptions, matches resumes and helps apply.",
    description: "AI-powered job application automation platform that analyzes job descriptions, matches resumes, and assists in applying to relevant roles.",
    tech: [
      "Python",
      "FastAPI",
      "AI APIs",
      "React"
    ],
    featured: true,
    image: {
      file: "agenthire",
      height: 862,
      alt: "AgentHire upload screen inviting the user to add a resume"
    },
    links: [
      {
        label: "Web App",
        url: "https://agenthire-ten.vercel.app",
        kind: "live"
      },
      {
        label: "Backend API",
        url: "https://agent-hire-backend.onrender.com",
        kind: "live"
      },
      {
        label: "Backend Code",
        url: "https://github.com/Rishu22889/agenthire-backend",
        kind: "code"
      },
      {
        label: "Sandbox",
        url: "https://agent-hire-sandbox.onrender.com",
        kind: "live"
      }
    ],
    stages: [
      {
        name: "Analyze",
        detail: "Reads the job description."
      },
      {
        name: "Match",
        detail: "Matches resumes against it."
      },
      {
        name: "Apply",
        detail: "Assists in applying to relevant roles."
      }
    ]
  },
  {
    id: "placement",
    title: "Placement Prediction System",
    name: "Placement Prediction",
    summary: "Predicts student placement outcomes with a Random Forest.",
    description: "End-to-end machine learning web application that predicts student placement outcomes using a Random Forest model based on academic and skill-related features.",
    tech: [
      "Python",
      "Scikit-learn",
      "Random Forest",
      "Flask"
    ],
    featured: false,
    links: [
      {
        label: "GitHub",
        url: "https://github.com/Rishu22889/ML/tree/main/Projects/Student_Placement",
        kind: "code"
      },
      {
        label: "Live Demo",
        url: "https://ml-dfgy.onrender.com/",
        kind: "live"
      }
    ]
  },
  {
    id: "spam",
    title: "Email Spam Classifier",
    name: "Email Spam Classifier",
    summary: "TF-IDF features and probabilistic models.",
    description: "Machine learning-based spam detection system using TF-IDF feature extraction and probabilistic models.",
    tech: [
      "Python",
      "NLP",
      "Scikit-learn",
      "TF-IDF"
    ],
    featured: false,
    image: {
      file: "spam",
      height: 905,
      alt: "Email classifier flagging a pasted message as a scam"
    },
    links: [
      {
        label: "GitHub",
        url: "https://github.com/Rishu22889/email_spam_classifier",
        kind: "code"
      },
      {
        label: "Live Demo",
        url: "https://email-spam-classifier-7pct.onrender.com",
        kind: "live"
      }
    ]
  },
  {
    id: "scratch",
    title: "ML Models From Scratch",
    name: "ML Models From Scratch",
    summary: "Core algorithms, rebuilt in NumPy.",
    description: "Implemented core machine learning algorithms from scratch using NumPy to deeply understand mathematical foundations.",
    tech: [
      "Python",
      "NumPy",
      "Linear Regression",
      "Decision Trees"
    ],
    featured: false,
    links: [
      {
        label: "GitHub",
        url: "https://github.com/Rishu22889/ML/tree/main/ML_from_Scratch",
        kind: "code"
      }
    ]
  },
  {
    id: "anomaly",
    title: "Anomaly Detection System",
    name: "Anomaly Detection",
    summary: "Unsupervised detection with statistical methods.",
    description: "Unsupervised learning project to detect anomalies in structured datasets using statistical methods.",
    tech: [
      "Python",
      "Unsupervised ML",
      "NumPy"
    ],
    featured: false,
    links: [
      {
        label: "GitHub",
        url: "https://github.com/Rishu22889/ML/tree/main/ML_from_Scratch/AnomalyDetection",
        kind: "code"
      }
    ]
  },
  {
    id: "codeforces",
    title: "Codeforces Problem Finder",
    name: "Codeforces Problem Finder",
    summary: "Find problems by rating and tags.",
    description: "Web utility that helps competitive programmers discover Codeforces problems based on rating and tags.",
    tech: [
      "JavaScript",
      "APIs",
      "Web Scraping"
    ],
    featured: false,
    links: [
      {
        label: "GitHub",
        url: "https://github.com/Rishu22889/codeforces-problem-finder",
        kind: "code"
      }
    ]
  }
];

export const projectById = (id: string) => projects.find((p) => p.id === id);
