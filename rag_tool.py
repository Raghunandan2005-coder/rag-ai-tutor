import ollama
import chromadb
import logging

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

try:
    chroma_client = chromadb.PersistentClient(
        path="./chroma_db"
    )
    logger.info("ChromaDB client initialized")
    
    collection = chroma_client.get_collection(
        name="big_data_material"
    )
    logger.info(f"Collection loaded. Total documents: {collection.count()}")
except Exception as e:
    logger.error(f"Error initializing ChromaDB: {e}")
    collection = None


def retrieve_documents(query: str) -> str:
    """Retrieve relevant documents from ChromaDB based on query."""
    try:
        logger.info(f"Retrieving documents for query: {query}")
        
        if not collection:
            error_msg = "ChromaDB collection not initialized"
            logger.error(error_msg)
            return error_msg
        
        # Get embedding for the query
        query_response = ollama.embed(
            model="nomic-embed-text",
            input=query
        )
        
        query_vector = query_response["embeddings"][0]
        logger.info(f"Query embedding generated. Dimensions: {len(query_vector)}")
        
        # Query the collection
        results = collection.query(
            query_embeddings=[query_vector],
            n_results=5
        )
        
        logger.info(f"Query returned {len(results['documents'][0])} documents")
        
        documents = results["documents"][0]
        
        if not documents:
            return "No relevant documents found for your query."
        
        return "\n\n".join(documents)
        
    except Exception as e:
        error_msg = f"Error retrieving documents: {str(e)}"
        logger.error(error_msg)
        return error_msg