# RAG-Based AI Tutor

A Retrieval-Augmented Generation (RAG) based AI Tutor designed to answer student questions using their own study material.

The project combines Google ADK, Gemini, Ollama embeddings, ChromaDB, and React to retrieve relevant information from study documents and generate context-aware explanations.



## Features

- Answers questions from student study material
- Semantic retrieval using vector embeddings
- Retrieval-Augmented Generation (RAG)
- AI agent built using Google ADK
- Gemini for response generation
- Local embeddings using Ollama
- ChromaDB for vector storage and similarity search
- Voice-based question input using browser speech recognition
- React-based interactive chat interface
- Automatic ADK session management



## Architecture

.
                 STUDY MATERIAL
                       |
                       v
                Document Loader
                       |
                       v
                 Text Chunking
                       |
                       v
            Ollama Embedding Model
             (nomic-embed-text)
                       |
                       v
                   ChromaDB
                       |
                       |
                       v
Student --> React Frontend --> Google ADK Agent
                                   |
                                   v
                          retrieve_documents()
                                   |
                                   v
                               ChromaDB
                                   |
                                   v
                          Relevant Context
                                   |
                                   v
                                Gemini
                                   |
                                   v
                         Grounded AI Response
                                   |
                                   v
                           React Frontend




How It Works

The project consists of two major RAG stages.

 1. Document Ingestion

The study material is loaded and divided into smaller chunks using `RecursiveCharacterTextSplitter`.

Each chunk is converted into a numerical embedding using the **`nomic-embed-text`** model through Ollama.

The text chunks and their corresponding embeddings are stored in ChromaDB.


Study Document
      |
      v
Text Chunking
      |
      v
nomic-embed-text
      |
      v
Vector Embeddings
      |
      v
ChromaDB


 2. Retrieval and Answer Generation

When a student asks a question:

1. The question is converted into an embedding using nomic-embed-text.
2. ChromaDB performs semantic similarity search.
3. The most relevant document chunks are retrieved.
4. The Google ADK agent uses the retrieve_documents tool.
5. The retrieved study material is provided as context.
6. Gemini generates a student-friendly response based primarily on the retrieved material.


Student Question
       |
       v
Query Embedding
       |
       v
ChromaDB Search
       |
       v
Relevant Chunks
       |
       v
Google ADK Agent
       |
       v
Gemini
       |
       v
AI Tutor Response


---

## Tech Stack

### AI and RAG

- Google Agent Development Kit (ADK)
- Gemini
- Ollama
- nomic-embed-text
- ChromaDB
- LangChain Document Loaders
- LangChain Text Splitters

### Backend

- Python
- Google ADK API Server

### Frontend

- React
- Vite
- JavaScript
- CSS
- Browser Speech Recognition API


## Project Structure


AITutor/
|
|-- agent.py
|-- rag_tool.py
|-- Rag dl.py
|-- __init__.py
|-- requirements.txt
|-- .env.example
|-- .gitignore
|
`-- ai-tutor-frontend/
    |
    |-- src/
    |   |-- App.jsx
    |   |-- App.css
    |   `-- main.jsx
    |
    |-- package.json
    |-- package-lock.json
    |-- vite.config.js
    `-- index.html


## Installation

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd <YOUR_REPOSITORY_NAME>
```

### 2. Create a Python Virtual Environment

```bash
python -m venv .venv
```

On Windows:

```bash
.venv\Scripts\activate
```

On macOS/Linux:

```bash
source .venv/bin/activate
```

### 3. Install Python Dependencies

```bash
pip install -r requirements.txt
```

---

## Environment Variables

Create a `.env` file in the project directory.

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

An `.env.example` file can be used to show the required environment variables without exposing real credentials.

**Never commit your actual API key or `.env` file to GitHub.**

---

## Ollama Setup

The current implementation uses Ollama to generate embeddings locally.

Install Ollama and pull the embedding model:

```bash
ollama pull nomic-embed-text
```

Check that the model is installed:

```bash
ollama list
```

Ollama must be running while generating document and query embeddings.

---

## Build the Vector Database

Configure the path to your study document in the ingestion script and run:

bash
python "Rag dl.py"


The ingestion pipeline performs:


Document Loading
       |
       v
Chunking
       |
       v
Embedding Generation
       |
       v
ChromaDB Storage


## Run the ADK Backend

From the directory containing the `AITutor` package:

bash
adk api_server --allow_origins=http://localhost:5173 --port 8000 AITutor


The backend runs locally on:
text
http://127.0.0.1:8000


## Run the Frontend

Open another terminal:

bash
cd AITutor/ai-tutor-frontend
npm install
npm run dev


Open the local URL displayed by Vite in your browser.


## Example RAG Flow

A student can ask:


What is big data visualization?


The AI Tutor does not simply send the question directly to the LLM.

Instead, it follows the RAG pipeline:

text
Question
   |
   v
Query Embedding
   |
   v
Semantic Search
   |
   v
Relevant Study Material
   |
   v
ADK Agent
   |
   v
Gemini
   |
   v
Grounded Explanation


## Voice Input

The frontend supports browser-based speech recognition.

text
Student Voice
      |
      v
Speech Recognition
      |
      v
Text Question
      |
      v
RAG Pipeline
      |
      v
AI Tutor Response


The current implementation supports voice input through browser speech recognition. It does not currently provide full real-time bidirectional voice conversation.

---

## Current Limitations

This project is currently an MVP running locally.

- Ollama must be available for embedding generation.
- ChromaDB currently runs locally.
- Gemini requires API access and available quota.
- Study documents currently go through a separate ingestion process.
- The ingestion script currently requires the study material path to be configured.
- Browser speech recognition depends on browser support.
- Cloud deployment is not yet implemented.

---

## Future Improvements

- Upload study documents directly through the frontend
- Support PDF, DOCX, TXT, and other document formats
- Multimodal RAG for images, diagrams, and tables
- Advanced retrieval strategies
- Reranking
- Metadata filtering
- Conversation memory
- Automatic quiz generation
- Personalized revision
- Student learning progress tracking
- Real-time bidirectional voice tutoring
- Cloud deployment
- Production-ready vector database
- Authentication and multiple student accounts

---

## Project Goal

The goal of this project is to build an end-to-end RAG application rather than simply calling an LLM API.

The project combines:

text
Document Processing
        +
Embeddings
        +
Vector Database
        +
Semantic Retrieval
        +
Agent Tool Calling
        +
LLM Generation
        +
Frontend Interaction


The result is an AI Tutor that can retrieve relevant information from study material and use it to provide contextual learning assistance.

---

## Project Status

**Local MVP completed**

Current architecture:

React Frontend
      |
      v
Google ADK Agent
      |
      v
RAG Retrieval Tool
      |
      v
Ollama + ChromaDB
      |
      v
Gemini
      |
      v
AI Tutor Response
