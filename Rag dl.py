import warnings
warnings.filterwarnings("ignore", category=DeprecationWarning)
import os 
import ollama
import chromadb
from langchain_community.document_loaders import Docx2txtLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter

from google import genai

gemini_client = genai.Client(
    api_key=os.environ.get("GEMINI_API_KEY")
)


loader = Docx2txtLoader(r"E:\RAG\RAG Hands On\unit-5 big data.docx")

documents =loader.load()

print("number of documents:",len(documents))
print(documents[0])



text_splitter = RecursiveCharacterTextSplitter(chunk_size=500,chunk_overlap=50)
chunks = text_splitter.split_documents(documents)

# converting into Ollama Embeddings

embeddings = []
for chunk in chunks:
    response = ollama.embed(model="nomic-embed-text", input=chunk.page_content)
    vector =response['embeddings'][0]
    embeddings.append(vector)

print("number of embeddings:",len(embeddings))
print ("Embedding dimensions:",len(embeddings[0]))

chroma_client = chromadb.PersistentClient(path="./chroma_db")

collection = chroma_client.get_or_create_collection(name="big_data_material")
# store in CHROMADB
collection.upsert(
    ids=[f"chunk_{i}" for i in range(len(chunks))],
    documents=[chunk.page_content for chunk in chunks],
    embeddings=embeddings,
)

print("stored:",collection.count())



def retrieve_documents(query: str):
    """search for relevant documents based on the query and return the results."""
    query_response = ollama.embed(model="nomic-embed-text", input=query)
    query_vector = query_response['embeddings'][0]  

    results = collection.query(query_embeddings=[query_vector], n_results=10)
    
    documents = results["documents"][0]
    return"\n\n".join(documents)


