# StudyPal — AI Educational Assistant

Source: https://github.com/ArjoGhosh12/StudyPal

What makes an answer useful to a student who has one textbook open and a question about one paragraph?

I built StudyPal around the chapter a student selects. The first task is to find passages that help answer the question, even when the textbook uses different words.

I split chapter PDFs into passages and encode them with sentence transformers. ChromaDB stores those embeddings. Maximal marginal relevance helps retrieve useful passages without repeating the same explanation. LangChain supplies them to GPT-OSS 120B through Groq.

The indexing script uses a 2,000-character chunk target with 500 characters of overlap. The Streamlit application searches the selected chapter using maximal marginal relevance (MMR). Model answers are limited by textbook coverage and retrieval quality.

The Streamlit interface offers Class 12 biology, physics and chemistry. Choose an available chapter, ask a question, practise with quizzes or look for a related video. Coverage depends on the indexed material.

Technology: Streamlit · LangChain · ChromaDB · Groq · RAG

Limitations and future work: I’d evaluate which passages each answer depends on and flag questions that the selected chapter cannot resolve. A fluent answer still needs checking against the text.

Implementation: https://github.com/ArjoGhosh12/StudyPal/blob/HEAD/src/main.py

Demo: https://studypal-a12.streamlit.app/
